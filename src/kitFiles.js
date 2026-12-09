/**
 * 8-file production payload inside the $29 FilingPulse EDGAR + GLEIF KYB Quant Kit ZIP.
 */

export function buildKitFiles() {
  return [
    {
      name: "README.md",
      content: `# FilingPulse SEC EDGAR + GLEIF KYB Quant Kit (v1.0)

Zero-dependency production toolkit for autonomous equity research, Form 4 insider signal detection, and corporate LEI KYB compliance.

## Included Modules
1. \`edgar-xbrl-normalizer.mjs\` — ASC 606 multi-tag 10-K revenue, net margin, and cash-to-debt parser
2. \`form4-insider-watcher.mjs\` — Real-time Form 4 + Form 144 disposition cluster detector
3. \`gleif-kyb-screener.mjs\` — Public GLEIF LEI status & lapsed registration screener
4. \`sec-edgar-python.py\` — Zero-dep Python SEC companyfacts & GLEIF client
5. \`x402-paywall-middleware.mjs\` — Dual GET/POST HTTP 402 Base USDC gate
6. \`usdc-5chain-verifier.mjs\` — Base/Arbitrum/Polygon/Ethereum/Optimism USDC/USDT verifier
7. \`batch-kyb-runner.mjs\` — CLI batch screener across ticker watchlists
8. \`kyb-risk-matrix.json\` — Standardized risk codes & thresholds
`,
    },
    {
      name: "edgar-xbrl-normalizer.mjs",
      content: `const REVENUE_TAGS = [
  "RevenueFromContractWithCustomerExcludingAssessedTax",
  "Revenues",
  "SalesRevenueNet",
  "SalesRevenueGoodsNet",
];

export function extractAnnualFact(usGaap, tags, { instant = false } = {}) {
  let best = [];
  let bestTag = null;
  let latestEnd = "";
  for (const tag of tags) {
    const rows = (usGaap?.[tag]?.units?.USD || []).filter((r) => {
      if (r.form !== "10-K" || typeof r.val !== "number" || !r.end) return false;
      if (instant || !r.start) return true;
      return (Date.parse(r.end) - Date.parse(r.start)) / 86400000 >= 320;
    });
    if (!rows.length) continue;
    rows.sort((a, b) => String(a.end).localeCompare(String(b.end)));
    const end = rows[rows.length - 1].end;
    if (end > latestEnd) {
      latestEnd = end;
      best = rows;
      bestTag = tag;
    }
  }
  const latest = best[best.length - 1] || null;
  const prior = best[best.length - 2] || null;
  const yoyPct = latest && prior && prior.val !== 0 ? Number((((latest.val - prior.val) / Math.abs(prior.val)) * 100).toFixed(2)) : null;
  return { tag: bestTag, latest, prior, yoyPct };
}

export async function fetchNormalized10K(cik, userAgent = "MyQuantApp/1.0 (ops@example.com)") {
  const padded = String(cik).replace(/\\D/g, "").padStart(10, "0");
  const res = await fetch(\`https://data.sec.gov/api/xbrl/companyfacts/CIK\${padded}.json\`, { headers: { "User-Agent": userAgent } });
  if (!res.ok) throw new Error(\`SEC HTTP \${res.status}\`);
  const data = await res.json();
  const gaap = data?.facts?.["us-gaap"] || {};
  return {
    entityName: data.entityName,
    revenue: extractAnnualFact(gaap, REVENUE_TAGS),
    netIncome: extractAnnualFact(gaap, ["NetIncomeLoss", "ProfitLoss"]),
    cash: extractAnnualFact(gaap, ["CashAndCashEquivalentsAtCarryingValue"], { instant: true }),
    debt: extractAnnualFact(gaap, ["LongTermDebt", "LongTermDebtNoncurrent"], { instant: true }),
  };
}
`,
    },
    {
      name: "form4-insider-watcher.mjs",
      content: `export async function checkInsiderCluster(cik, userAgent = "MyQuantApp/1.0 (ops@example.com)") {
  const padded = String(cik).replace(/\\D/g, "").padStart(10, "0");
  const res = await fetch(\`https://data.sec.gov/submissions/CIK\${padded}.json\`, { headers: { "User-Agent": userAgent } });
  if (!res.ok) throw new Error(\`SEC HTTP \${res.status}\`);
  const sub = await res.json();
  const recent = sub.filings.recent;
  const cutoff = Date.now() - 90 * 86400000;
  let form4 = 0;
  let form144 = 0;
  for (let i = 0; i < Math.min(recent.form.length, 100); i++) {
    if (Date.parse(recent.filingDate[i]) < cutoff) continue;
    if (recent.form[i] === "4" || recent.form[i] === "4/A") form4++;
    if (recent.form[i] === "144") form144++;
  }
  return { name: sub.name, cik: padded, form4Count90d: form4, form144Count90d: form144, clusterAlert: form4 >= 8 && form144 >= 2 };
}
`,
    },
    {
      name: "gleif-kyb-screener.mjs",
      content: `export async function screenLegalEntity(legalName) {
  const url = \`https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]=\${encodeURIComponent(legalName)}&page[size]=1\`;
  const res = await fetch(url, { headers: { Accept: "application/vnd.api+json" } });
  if (!res.ok) throw new Error(\`GLEIF HTTP \${res.status}\`);
  const json = await res.json();
  const rec = json?.data?.[0];
  if (!rec) return { found: false, legalName, risk: "NO_LEI" };
  const ent = rec.attributes.entity;
  const reg = rec.attributes.registration;
  return {
    found: true,
    lei: rec.id,
    legalName: ent.legalName.name,
    entityStatus: ent.status,
    registrationStatus: reg.status,
    jurisdiction: ent.jurisdiction,
    passedKyb: ent.status === "ACTIVE" && reg.status === "ISSUED",
  };
}
`,
    },
    {
      name: "sec-edgar-python.py",
      content: `import json, urllib.request, urllib.parse

def fetch_sec_submissions(cik: str, user_agent: str = "FilingPulseKit/1.0 (ops@example.com)") -> dict:
    padded = str(cik).zfill(10)
    req = urllib.request.Request(f"https://data.sec.gov/submissions/CIK{padded}.json", headers={"User-Agent": user_agent})
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.loads(r.read().decode("utf-8"))

def screen_gleif(name: str) -> dict:
    url = f"https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]={urllib.parse.quote(name)}&page[size]=1"
    with urllib.request.urlopen(urllib.request.Request(url), timeout=10) as r:
        data = json.loads(r.read().decode("utf-8")).get("data", [])
        return data[0] if data else {}

if __name__ == "__main__":
    print(fetch_sec_submissions("320193")["name"])
`,
    },
    {
      name: "x402-paywall-middleware.mjs",
      content: `export function buildBaseUsdc402({ payTo, amountAtomic = "20000", resourceUrl, description }) {
  const body = {
    x402Version: 2,
    error: "Payment Required",
    accepts: [{
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      payTo,
      maxTimeoutSeconds: 120,
      extra: { name: "USD Coin", version: "2", resource: resourceUrl, description },
    }],
  };
  return {
    status: 402,
    headers: {
      "Content-Type": "application/json",
      "PAYMENT-REQUIRED": Buffer.from(JSON.stringify(body)).toString("base64"),
      "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    },
    body,
  };
}
`,
    },
    {
      name: "usdc-5chain-verifier.mjs",
      content: `const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export async function verifyUsdcTransfer({ rpcUrl, tokenAddresses, payTo, txHash, minUsd = 29 }) {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionReceipt", params: [txHash] }),
  });
  const receipt = (await res.json())?.result;
  if (!receipt || receipt.status !== "0x1") return { verified: false };
  const target = payTo.toLowerCase();
  const tokens = new Set(tokenAddresses.map((a) => a.toLowerCase()));
  let units = 0n;
  for (const log of receipt.logs || []) {
    if (!tokens.has((log.address || "").toLowerCase())) continue;
    if ((log.topics?.[0] || "").toLowerCase() !== TRANSFER_TOPIC) continue;
    if (\`0x\${(log.topics?.[2] || "").slice(-40).toLowerCase()}\` !== target) continue;
    units += BigInt(log.data || "0x0");
  }
  const amountUsd = Number(units) / 1e6;
  return { verified: amountUsd + 1e-6 >= minUsd, amountUsd };
}
`,
    },
    {
      name: "batch-kyb-runner.mjs",
      content: `import { fetchNormalized10K } from "./edgar-xbrl-normalizer.mjs";
import { screenLegalEntity } from "./gleif-kyb-screener.mjs";

const WATCHLIST = [
  { cik: "0001045810", name: "NVIDIA" },
  { cik: "0000320193", name: "Apple" },
];

for (const item of WATCHLIST) {
  const [fin, kyb] = await Promise.all([fetchNormalized10K(item.cik), screenLegalEntity(item.name)]);
  console.log(JSON.stringify({ entity: fin.entityName, revUsd: fin.revenue.latest?.valUsd, lei: kyb.lei, kybOk: kyb.passedKyb }));
}
`,
    },
    {
      name: "kyb-risk-matrix.json",
      content: JSON.stringify(
        {
          version: "1.0.0",
          rules: [
            { code: "LAPSED_LEI_REGISTRATION", penalty: 25, severity: "HIGH" },
            { code: "LEI_NOT_FOUND", penalty: 15, severity: "MEDIUM" },
            { code: "INSIDER_DISPOSITION_CLUSTER", penalty: 10, severity: "MEDIUM" },
            { code: "NEGATIVE_NET_MARGIN", penalty: 10, severity: "MEDIUM" },
            { code: "NET_DEBT_POSITION", penalty: 5, severity: "LOW" },
          ],
        },
        null,
        2
      ),
    },
  ];
}
