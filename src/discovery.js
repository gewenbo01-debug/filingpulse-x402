/**
 * Machine-readable discovery documents & XML sitemap for FilingPulse x402.
 */

import { GUIDE_SLUGS, PAY_TO_ADDRESS, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";

export function buildX402Discovery(baseUrl) {
  return {
    version: 2,
    service: SERVICE_ID,
    name: SERVICE_NAME,
    network: "eip155:8453",
    payTo: PAY_TO_ADDRESS,
    resources: [`${baseUrl}/api/company-dossier`],
    endpoints: [
      {
        path: "/api/company-dossier",
        method: "GET",
        methods: ["GET", "POST"],
        priceUsd: PRICING.dossierUsd,
        amountAtomic: PRICING.dossierAtomic,
        description:
          "Live SEC EDGAR XBRL 10-K financial ratios, Form 4 + Form 144 insider cluster detection, and GLEIF LEI corporate KYB screening ($0.02 Base USDC).",
      },
    ],
    freeEndpoints: ["/api/health", "/api/lookup", "/api/kit-manifest", "/mcp"],
  };
}

export function buildOpenApiSpec(baseUrl) {
  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Zero-API-key SEC EDGAR submissions, ASC 606-safe XBRL 10-K financial KPIs, Form 4 insider velocity, and GLEIF LEI corporate KYB intelligence over REST, MCP, and x402.",
      "x-guidance":
        "Use FREE GET /api/lookup?q=NVDA for CIK, recent SEC filings, and GLEIF LEI status. Use PAID GET/POST /api/company-dossier?q=NVDA ($0.02 Base USDC via x402) for full XBRL revenue, net margin, cash-to-debt, and Form 4/144 KYB risk dossier.",
      contact: {
        name: "GeWenbo (gewenbo.eth)",
        email: "gewenbo888@gmail.com",
        url: "https://psyverse.fun/payment",
      },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: { operationId: "healthCheck", summary: "Service health", security: [], responses: { 200: { description: "OK" } } },
      },
      "/api/lookup": {
        get: {
          operationId: "lookupCompanyQuick",
          summary: "Free SEC CIK/filing cadence and GLEIF LEI entity lookup",
          security: [],
          parameters: [{ name: "q", in: "query", required: false, schema: { type: "string" } }],
          responses: { 200: { description: "Company SEC + GLEIF summary" } },
        },
      },
      "/api/company-dossier": {
        get: {
          operationId: "getCompanyDossierPaid",
          summary: "Full SEC XBRL financials, Form 4 insider velocity, and GLEIF LEI KYB dossier ($0.02 Base USDC via x402)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: String(PRICING.dossierUsd), currency: "USD" },
          },
          parameters: [{ name: "q", in: "query", required: false, schema: { type: "string" } }],
          responses: {
            200: { description: "Full company dossier JSON" },
            402: { description: "x402 Payment Required" },
          },
        },
        post: {
          operationId: "postCompanyDossierPaid",
          summary: "Full SEC XBRL financials & GLEIF LEI KYB dossier via POST ($0.02 Base USDC via x402)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: String(PRICING.dossierUsd), currency: "USD" },
          },
          responses: {
            200: { description: "Full company dossier JSON" },
            402: { description: "x402 Payment Required" },
          },
        },
      },
      "/api/verify-tx": {
        post: {
          operationId: "verifyKitOrder",
          summary: "Verify 5-chain USDC/USDT txHash ($29 Kit) and issue download token",
          security: [],
          responses: { 200: { description: "Order verified and download token issued" } },
        },
      },
    },
  };
}

export function buildMcpDiscovery(baseUrl) {
  return {
    mcpVersion: "2024-11-05",
    name: SERVICE_NAME,
    serverId: SERVICE_ID,
    version: SERVICE_VERSION,
    transport: "streamable-http",
    endpoint: `${baseUrl}/mcp`,
    openapi: `${baseUrl}/openapi.json`,
    x402: `${baseUrl}/.well-known/x402.json`,
    tools: [
      "lookup_sec_gleif_entity",
      "list_supported_public_companies",
      "inspect_edgar_kyb_kit",
      "get_company_xbrl_dossier",
    ],
  };
}

export function buildLlmsTxt(baseUrl) {
  const guideLines = GUIDE_SLUGS.map((g) => `- ${g.title}: ${baseUrl}/guides/${g.slug}`);
  return `# ${SERVICE_NAME}

> Live SEC EDGAR submissions, ASC 606-safe XBRL 10-K financial KPIs, Form 4 insider velocity, and GLEIF LEI corporate KYB screening over REST, MCP, and Base USDC x402.

## Free Endpoints & Tools
- Free SEC + GLEIF Lookup: ${baseUrl}/api/lookup?q=NVDA
- Remote MCP Endpoint (Streamable HTTP): ${baseUrl}/mcp
- Shareable KYB & Filing Report: ${baseUrl}/report?q=NVDA
- README SVG Badge: ${baseUrl}/badge.svg?q=NVDA

## Paid Endpoints (x402 Base USDC)
- Full SEC XBRL + Form 4 + GLEIF KYB Dossier ($0.02 USDC, GET or POST): ${baseUrl}/api/company-dossier?q=NVDA
- OpenAPI Spec: ${baseUrl}/openapi.json
- x402 Discovery: ${baseUrl}/.well-known/x402.json

## FilingPulse EDGAR + KYB Quant Kit ($29 Digital Product)
- Instant 5-chain USDC/USDT Checkout: ${baseUrl}/#checkout
- Sovereign AI Builder Bundle ($59): https://sovereign-ai.psyverse.fun

## Engineering & Compliance Guides
${guideLines.join("\n")}
`;
}

export function buildRobotsTxt(baseUrl) {
  return `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
}

export function buildSitemapXml(baseUrl) {
  const urls = ["/", ...GUIDE_SLUGS.map((g) => `/guides/${g.slug}`)];
  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${baseUrl}${u}</loc>
    <changefreq>weekly</changefreq>
    <priority>${u === "/" ? "1.0" : "0.8"}</priority>
  </url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}
