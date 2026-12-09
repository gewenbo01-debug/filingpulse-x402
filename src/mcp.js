/**
 * Streamable HTTP & stdio MCP Server for FilingPulse x402.
 */

import { PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import { BUILTIN_COMPANIES, analyzeCompany } from "./edgar.js";
import { getKitManifest } from "./txVerifier.js";
import { buildPaymentRequiredBody, encodeBase64Json, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "lookup_sec_gleif_entity",
    description:
      "Free live lookup of a US public company or legal entity via SEC EDGAR submissions and GLEIF LEI registry. Returns CIK, ticker, SIC, 90-day Form 4/144/8-K velocity, LEI status, and KYB risk score.",
    annotations: {
      title: "Lookup SEC EDGAR & GLEIF Entity (Free)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        q: { type: "string", description: "Ticker symbol (e.g. NVDA, AAPL), 10-digit CIK, or legal company name" },
      },
      required: ["q"],
    },
  },
  {
    name: "list_supported_public_companies",
    description:
      "List pre-indexed benchmark public companies (AAPL, NVDA, MSFT, COIN, MSTR, etc.) with verified SEC CIK and GLEIF LEI identifiers.",
    annotations: {
      title: "List Benchmark SEC CIK & GLEIF LEI Registry",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
  {
    name: "inspect_edgar_kyb_kit",
    description:
      "Inspect the 8-file manifest, line counts, and 5-chain USDC/USDT checkout details for the $29 FilingPulse SEC EDGAR + GLEIF KYB Quant Kit ZIP.",
    annotations: {
      title: "Inspect $29 EDGAR + KYB Quant Kit",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
  {
    name: "get_company_xbrl_dossier",
    description:
      "Fetch a complete SEC XBRL 10-K financial dossier (ASC 606 revenue, YoY growth, net margin, cash-to-debt), Form 4 insider velocity, and GLEIF LEI KYB verification ($0.02 Base USDC via x402).",
    annotations: {
      title: "Full SEC XBRL & GLEIF KYB Dossier (x402 Paid)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        q: { type: "string", description: "Ticker symbol, SEC CIK, or company name (e.g. NVDA)" },
      },
      required: ["q"],
    },
  },
];

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message, data = undefined) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  return { jsonrpc: "2.0", id: id ?? null, error };
}

export async function handleMcpRequest({ body, headers = {}, baseUrl }, deps = {}) {
  if (!body || typeof body !== "object") {
    return { status: 400, body: jsonRpcError(null, -32600, "Invalid JSON-RPC request") };
  }

  const { id, method, params = {} } = body;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return { status: 204, body: null };
  }

  if (method === "initialize") {
    return {
      status: 200,
      body: jsonRpcResult(id, {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: SERVICE_NAME, version: SERVICE_VERSION },
      }),
    };
  }

  if (method === "ping") {
    return { status: 200, body: jsonRpcResult(id, {}) };
  }

  if (method === "tools/list") {
    return { status: 200, body: jsonRpcResult(id, { tools: TOOL_LIST }) };
  }

  if (method !== "tools/call") {
    return { status: 404, body: jsonRpcError(id, -32601, `Unknown MCP method: ${method}`) };
  }

  const toolName = params?.name;
  const args = params?.arguments || {};

  try {
    if (toolName === "lookup_sec_gleif_entity") {
      const q = args.q || "NVDA";
      const report = await analyzeCompany({ q, deep: false, fetchFn: deps.fetchFn });
      return {
        status: 200,
        body: jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(report, null, 2) }] }),
      };
    }

    if (toolName === "list_supported_public_companies") {
      return {
        status: 200,
        body: jsonRpcResult(id, {
          content: [{ type: "text", text: JSON.stringify({ count: Object.keys(BUILTIN_COMPANIES).length, companies: BUILTIN_COMPANIES }, null, 2) }],
        }),
      };
    }

    if (toolName === "inspect_edgar_kyb_kit") {
      return {
        status: 200,
        body: jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(getKitManifest(), null, 2) }] }),
      };
    }

    if (toolName === "get_company_xbrl_dossier") {
      const q = args.q || "NVDA";
      const resourceUrl = `${baseUrl}/api/company-dossier`;
      const description = "Full SEC EDGAR XBRL 10-K financials, Form 4 insider velocity & GLEIF LEI KYB dossier ($0.02 Base USDC)";
      const hasSig = Boolean(extractPaymentHeader(headers));

      if (!hasSig) {
        const payBody = buildPaymentRequiredBody({
          amountAtomic: PRICING.dossierAtomic,
          resourceUrl,
          description,
        });
        return {
          status: 402,
          headers: { "PAYMENT-REQUIRED": encodeBase64Json(payBody) },
          body: jsonRpcError(id, 402, "x402 payment required ($0.02 Base USDC)", payBody),
        };
      }

      const settled = await verifyAndSettleX402({
        headers,
        amountAtomic: PRICING.dossierAtomic,
        resourceUrl,
        description,
        fetchFn: deps.fetchFn,
      });

      if (!settled.ok) {
        const payBody = buildPaymentRequiredBody({
          amountAtomic: PRICING.dossierAtomic,
          resourceUrl,
          description,
        });
        return {
          status: 402,
          headers: { "PAYMENT-REQUIRED": encodeBase64Json(payBody) },
          body: jsonRpcError(id, 402, settled.reason, payBody),
        };
      }

      const dossier = await analyzeCompany({ q, deep: true, fetchFn: deps.fetchFn });
      const settleB64 = encodeBase64Json(settled.settlement);
      return {
        status: 200,
        headers: { "PAYMENT-RESPONSE": settleB64, "X-PAYMENT-RESPONSE": settleB64 },
        body: jsonRpcResult(id, {
          content: [{ type: "text", text: JSON.stringify({ service: SERVICE_ID, settlement: settled.settlement, ...dossier }, null, 2) }],
        }),
      };
    }

    return { status: 404, body: jsonRpcError(id, -32601, `Unknown tool: ${toolName}`) };
  } catch (err) {
    return { status: 400, body: jsonRpcError(id, -32602, err.message) };
  }
}
