import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { extractLatestAnnualMetrics, normalizeGleifRecord, summarizeSubmissions } from "../src/edgar.js";
import { routeRequest } from "../src/router.js";
import { buildZipBuffer, issueOrderToken, verifyOnChainStablecoinOrder, verifyOrderToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

const MOCK_FACTS = {
  facts: {
    "us-gaap": {
      Revenues: {
        units: { USD: [{ form: "10-K", fy: 2018, start: "2017-09-30", end: "2018-09-29", val: 265595000000, filed: "2018-11-05" }] },
      },
      RevenueFromContractWithCustomerExcludingAssessedTax: {
        units: {
          USD: [
            { form: "10-K", fy: 2025, start: "2024-09-29", end: "2025-09-27", val: 416161000000, filed: "2025-11-01" },
            { form: "10-K", fy: 2026, start: "2026-06-28", end: "2026-09-26", val: 110000000000, filed: "2026-10-30" },
            { form: "10-K", fy: 2026, start: "2025-09-28", end: "2026-09-26", val: 478834000000, filed: "2026-10-30" },
          ],
        },
      },
      NetIncomeLoss: {
        units: {
          USD: [
            { form: "10-K", fy: 2025, start: "2024-09-29", end: "2025-09-27", val: 112010000000, filed: "2025-11-01" },
            { form: "10-K", fy: 2026, start: "2025-09-28", end: "2026-09-26", val: 132175000000, filed: "2026-10-30" },
          ],
        },
      },
      CashAndCashEquivalentsAtCarryingValue: {
        units: { USD: [{ form: "10-K", fy: 2026, end: "2026-09-26", val: 36305000000, filed: "2026-10-30" }] },
      },
      LongTermDebt: {
        units: { USD: [{ form: "10-K", fy: 2026, end: "2026-09-26", val: 78114000000, filed: "2026-10-30" }] },
      },
    },
  },
};

const MOCK_SUBMISSIONS = {
  cik: "0000320193",
  name: "Apple Inc.",
  tickers: ["AAPL"],
  exchanges: ["Nasdaq"],
  sic: "3571",
  sicDescription: "Electronic Computers",
  stateOfIncorporation: "CA",
  ein: "942404110",
  fiscalYearEnd: "0926",
  filings: {
    recent: {
      form: ["4", "144", "10-K", "8-K"],
      filingDate: [new Date().toISOString().slice(0, 10), new Date().toISOString().slice(0, 10), "2026-10-30", "2026-10-29"],
      accessionNumber: ["0000320193-26-000100", "0000320193-26-000099", "0000320193-26-000098", "0000320193-26-000097"],
      primaryDocument: ["f4.xml", "f144.xml", "10k.htm", "8k.htm"],
      items: ["", "", "", "2.02"],
    },
  },
};

const MOCK_GLEIF = {
  data: [
    {
      id: "549300S4KLFTLO7GSQ80",
      attributes: {
        entity: { legalName: { name: "NVIDIA CORPORATION" }, status: "ACTIVE", jurisdiction: "US-DE", headquartersAddress: { city: "Santa Clara", region: "US-CA", country: "US" } },
        registration: { status: "ISSUED", nextRenewalDate: "2027-08-01T00:00:00Z" },
      },
    },
  ],
};

async function mockFetch(url, init = {}) {
  const s = String(url);
  if (s.includes("data.sec.gov/submissions/")) {
    return new Response(JSON.stringify(MOCK_SUBMISSIONS), { status: 200 });
  }
  if (s.includes("data.sec.gov/api/xbrl/companyfacts/")) {
    return new Response(JSON.stringify(MOCK_FACTS), { status: 200 });
  }
  if (s.includes("api.gleif.org")) {
    return new Response(JSON.stringify(MOCK_GLEIF), { status: 200 });
  }
  if (init.method === "POST" && (s.includes("arbitrum") || s.includes("mainnet.base.org"))) {
    return new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        result: {
          status: "0x1",
          from: "0x1111111111111111111111111111111111111111",
          logs: [
            {
              address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
              topics: [
                "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
                "0x0000000000000000000000001111111111111111111111111111111111111111",
                "0x000000000000000000000000240c74a953fc04fe8cd713c68b53e94d9b449f8c",
              ],
              data: "0x0000000000000000000000000000000000000000000000000000000001ba8140", // 29,000,000 = $29
            },
          ],
        },
      }),
      { status: 200 }
    );
  }
  return new Response(JSON.stringify({}), { status: 404 });
}

// 1. ASC 606 multi-tag & full-year filter
const metrics = extractLatestAnnualMetrics(MOCK_FACTS);
assert.equal(metrics.revenue.tag, "RevenueFromContractWithCustomerExcludingAssessedTax");
assert.equal(metrics.revenue.latest.valUsd, 478834000000);
assert.equal(metrics.revenue.yoyPct, 15.06);
assert.equal(metrics.ratios.netMarginPct, 27.6);
console.log("PASS: ASC 606 XBRL normalizer ignores stale 2018 tag and 3-month slice");

// 2. Submissions & GLEIF parser
const sub = summarizeSubmissions(MOCK_SUBMISSIONS);
assert.equal(sub.velocity90d.form4InsiderFilings, 1);
assert.equal(sub.velocity90d.form144SaleNotices, 1);
const gleif = normalizeGleifRecord(MOCK_GLEIF);
assert.equal(gleif.lei, "549300S4KLFTLO7GSQ80");
assert.equal(gleif.registrationStatus, "ISSUED");
console.log("PASS: Submissions velocity & GLEIF normalizer");

// 3. 5-chain USDC/USDT verifier + ZIP + HMAC
const orderRes = await verifyOnChainStablecoinOrder({
  chain: "arbitrum",
  txHash: "0x" + "a".repeat(64),
  fetchFn: mockFetch,
});
assert.equal(orderRes.verified, true);
assert.equal(orderRes.token, "USDT");
assert.equal(orderRes.amountUsd, 29);
assert.equal(verifyOrderToken(orderRes.orderToken).valid, true);
const zipBuf = buildZipBuffer();
assert.equal(zipBuf.slice(0, 2).toString(), "PK");
console.log("PASS: 5-chain stablecoin verifier, HMAC token & PKZIP");

// 4. HTTP server integration (GET + POST 402-first + MCP + HEAD)
const server = http.createServer((req, res) => routeRequest(req, res, { fetchFn: mockFetch }));
server.listen(0, "127.0.0.1");
await once(server, "listening");
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

try {
  for (const p of ["/", "/icon.svg", "/.well-known/x402.json", "/.well-known/mcp.json", "/openapi.json", "/llms.txt", "/sitemap.xml", "/robots.txt", "/api/lookup?q=AAPL", "/badge.svg?q=AAPL", "/report?q=AAPL", "/guides/sec-edgar-xbrl-asc606-revenue-trap"]) {
    const r = await fetch(`${baseUrl}${p}`);
    assert.equal(r.status, 200, `Expected 200 on ${p}`);
  }
  const headHome = await fetch(`${baseUrl}/`, { method: "HEAD" });
  assert.equal(headHome.status, 200);
  const headMap = await fetch(`${baseUrl}/sitemap.xml`, { method: "HEAD" });
  assert.equal(headMap.status, 200);

  // Paid endpoint supports BOTH GET and POST 402-first
  for (const method of ["GET", "POST"]) {
    const r402 = await fetch(`${baseUrl}/api/company-dossier?q=AAPL`, { method });
    assert.equal(r402.status, 402, `Expected 402 on ${method} /api/company-dossier`);
    assert.ok(r402.headers.get("payment-required"));
    assert.ok((r402.headers.get("access-control-expose-headers") || "").toLowerCase().includes("payment-response"));
    const body = await r402.json();
    assert.equal(body.accepts[0].amount, "20000");
    assert.ok(body.extensions?.bazaar?.discoverable);
  }

  // Paid kit download
  const tok = issueOrderToken({ payer: "0x1111", chain: "base", txHash: "0x" + "b".repeat(64), amountUsd: 29 });
  const zipRes = await fetch(`${baseUrl}/api/download-kit?token=${encodeURIComponent(tok)}`);
  assert.equal(zipRes.status, 200);

  // MCP tools/list + tool call
  const mcpList = await fetch(`${baseUrl}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  const mcpJson = await mcpList.json();
  assert.equal(mcpJson.result.tools.length, 4);
  for (const t of mcpJson.result.tools) {
    assert.equal(t.annotations?.readOnlyHint, true);
    assert.equal(t.inputSchema?.additionalProperties, false);
  }
  console.log("PASS: HTTP routes, HEAD, dual GET/POST 402, ZIP download & MCP annotations");
} finally {
  server.close();
}

// 5. stdio MCP round-trip
const child = spawn(process.execPath, [path.join(PROJECT_ROOT, "bin/cli.mjs"), "--stdio"], {
  stdio: ["pipe", "pipe", "pipe"],
});
child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "list_supported_public_companies", arguments: {} } }) + "\n");
child.stdin.end();
let stdout = "";
for await (const chunk of child.stdout) stdout += chunk.toString();
const parsed = JSON.parse(stdout.trim());
assert.ok(parsed.result.content[0].text.includes("0001045810"));
console.log("PASS: stdio MCP round-trip verified");
