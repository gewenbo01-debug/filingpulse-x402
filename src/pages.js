/**
 * HTML Pages, Shareable KYB Reports, README SVG Badge & FAQPage SEO Guides for FilingPulse x402.
 */

import {
  ENS_NAME,
  GITHUB_REPO_URL,
  GUIDE_SLUGS,
  PAYMENT_PORTAL,
  PAYPAL_KIT_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_NAME,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fmtUsd(val) {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return "N/A";
  const n = Number(val);
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  return `${sign}$${abs.toLocaleString("en-US")}`;
}

export function renderBadgeSvg(report) {
  const ticker = esc(report?.secProfile?.tickers?.[0] || report?.query || "NVDA");
  const grade = esc(report?.riskAssessment?.grade || "A");
  const score = esc(report?.riskAssessment?.kybScore ?? 100);
  const leiStatus = esc(report?.gleifKyb?.registrationStatus || "ISSUED");
  const color = grade === "A" ? "#16a34a" : grade === "B" ? "#2563eb" : "#d97706";
  const label = `${ticker} KYB · ${grade} (${score}) · LEI ${leiStatus}`;
  const rightW = Math.max(150, label.length * 6.8 + 16);
  const leftW = 88;
  const totalW = Math.round(leftW + rightW);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="22" role="img" aria-label="FilingPulse: ${label}">
  <rect width="${leftW}" height="22" rx="4" fill="#0f172a"/>
  <rect x="${leftW - 4}" width="${rightW + 4}" height="22" rx="4" fill="${color}"/>
  <rect x="${leftW - 4}" width="6" height="22" fill="${color}"/>
  <text x="10" y="15" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#f8fafc">FilingPulse</text>
  <text x="${leftW + 8}" y="15" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="#ffffff">${label}</text>
</svg>`;
}

export function renderHomePage(baseUrl) {
  const manifest = getKitManifest();
  const guideLinks = GUIDE_SLUGS.map(
    (g) => `<li><a href="${esc(baseUrl)}/guides/${esc(g.slug)}">${esc(g.title)}</a></li>`
  ).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Stop Paying $499/mo for Stale KYB &amp; Broken SEC Scrapers | ${esc(SERVICE_NAME)}</title>
  <meta name="description" content="Live SEC EDGAR submissions, ASC 606-safe XBRL 10-K financials, Form 4 insider cluster alerts, and GLEIF LEI corporate KYB screening over REST, MCP, and $0.02 Base USDC x402." />
  <meta name="keywords" content="SEC EDGAR API, XBRL parser, GLEIF LEI KYB API, Form 4 insider trading API, x402 finance API, MCP server" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="https://filingpulse.psyverse.fun/" />
  <link rel="alternate" hreflang="en" href="https://filingpulse.psyverse.fun/" />
  <link rel="alternate" hreflang="zh-CN" href="https://filingpulse.psyverse.fun/" />
  <link rel="alternate" hreflang="x-default" href="https://filingpulse.psyverse.fun/" />
  <meta property="og:title" content="FilingPulse x402 — Live SEC EDGAR XBRL &amp; GLEIF KYB Intelligence" />
  <meta property="og:description" content="Live ASC 606-safe SEC 10-K XBRL financials, Form 4 insider velocity &amp; GLEIF LEI verification in <300ms. Free lookup, $0.02 x402 dossier, $29 Quant/KYB Kit." />
  <meta property="og:url" content="https://filingpulse.psyverse.fun/" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="https://filingpulse.psyverse.fun/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="FilingPulse x402 — SEC EDGAR &amp; GLEIF KYB Oracle" />
  <meta name="twitter:description" content="Zero-API-key SEC XBRL financials, Form 4 insider clusters &amp; GLEIF LEI screening." />
  <meta name="twitter:image" content="https://filingpulse.psyverse.fun/og.png" />
  <meta name="theme-color" content="#07111e" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"FilingPulse x402","url":"https://filingpulse.psyverse.fun/","publisher":{"@type":"Organization","name":"Psyverse","url":"https://psyverse.fun/"}}</script>
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  <style>
    :root { --bg: #07111e; --card: #0f1b2e; --ink: #f8fafc; --muted: #94a3b8; --accent: #38bdf8; --green: #34d399; --amber: #fbbf24; --border: #1e293b; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: var(--bg); color: var(--ink); line-height: 1.6; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 52px 20px 64px; }
    .hero { background: linear-gradient(135deg, #0c1729 0%, #10243d 100%); border: 1px solid var(--border); border-radius: 16px; padding: 32px; margin-bottom: 24px; }
    .badge { display: inline-block; background: rgba(56,189,248,0.14); color: var(--accent); padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; margin-bottom: 12px; }
    h1 { font-size: 32px; line-height: 1.25; margin: 0 0 12px; }
    h2 { font-size: 21px; margin: 28px 0 12px; }
    p { color: var(--muted); margin: 0 0 14px; }
    .lead { color: #e2e8f0; font-size: 16.5px; }
    .cta-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 18px; }
    .btn { display: inline-block; padding: 11px 18px; border-radius: 10px; font-weight: 600; text-decoration: none; cursor: pointer; border: none; font-size: 14.5px; }
    .btn-primary { background: var(--green); color: #052e16; }
    .btn-secondary { background: #1e293b; color: var(--ink); border: 1px solid #334155; }
    .panel { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 24px; margin-top: 20px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin-bottom: 14px; }
    label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 4px; }
    input, select { width: 100%; padding: 10px 12px; border-radius: 8px; border: 1px solid #334155; background: #07111e; color: var(--ink); font-size: 14px; }
    pre { background: #060d18; border: 1px solid var(--border); padding: 14px; border-radius: 10px; overflow-x: auto; font-size: 13px; color: #cbd5e1; }
    code { color: var(--amber); }
    .price-box { border: 1px solid #34d39955; background: linear-gradient(135deg, #091a16 0%, #0f1b2e 100%); }
    footer { margin-top: 36px; padding-top: 20px; border-top: 1px solid var(--border); font-size: 13px; color: var(--muted); }
    footer a, .panel a { color: var(--accent); }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <span class="badge">Live SEC EDGAR + GLEIF LEI · Zero API Keys · $0.02 x402 / $29 Kit</span>
      <h1>Stop Paying $499/mo for Stale KYB Vendors and Broken SEC Scrapers</h1>
      <p class="lead">
        Commercial financial data and KYB APIs cost $499–$2,000/mo, while naive SEC XBRL parsers fail silently by returning 2018 Apple revenue after ASC 606 tag shifts or mixing quarterly slices into annual numbers, costing weeks of bad quant signals and missed compliance flags.
        After 38 hours auditing 280+ SEC companyfacts trees and live GLEIF LEI records across 10-K/Form 4/Form 144 feeds, we engineered an ASC 606-safe XBRL + GLEIF oracle, so you verify public counterparties and insider velocity in under 300ms for $0 free lookup, $0.02/dossier via Base USDC x402, or $29 once for the full production codebase.
      </p>
      <div class="cta-row">
        <a class="btn btn-primary" href="#live-lookup">Run Free SEC + GLEIF Lookup</a>
        <a class="btn btn-secondary" href="#checkout">Get $29 EDGAR + KYB Kit</a>
        <a class="btn btn-secondary" href="https://sovereign-ai.psyverse.fun" target="_blank" rel="noopener">$59 All-18-Kit Bundle (Save $373)</a>
      </div>
    </section>

    <section id="live-lookup" class="panel">
      <h2>Live SEC EDGAR &amp; GLEIF Corporate KYB Probe</h2>
      <p>Enter any US ticker (<code>NVDA</code>, <code>AAPL</code>, <code>COIN</code>, <code>MSTR</code>), 10-digit CIK, or legal company name to inspect live SEC filings, 90-day Form 4/144 insider velocity, and GLEIF LEI status.</p>
      <div class="form-grid">
        <div>
          <label for="queryInput">Ticker / CIK / Company Name</label>
          <input id="queryInput" type="text" value="NVDA" placeholder="NVDA, AAPL, 0001045810..." />
        </div>
      </div>
      <div class="cta-row" style="margin-top:0;margin-bottom:14px;">
        <button class="btn btn-primary" type="button" onclick="runLookup()">Query Live SEC + GLEIF</button>
        <a id="shareLink" class="btn btn-secondary" href="/report?q=NVDA" target="_blank" rel="noopener">Open Shareable Report</a>
      </div>
      <pre id="lookupResult">Click "Query Live SEC + GLEIF" to inspect live official data...</pre>
    </section>

    <section id="checkout" class="panel price-box">
      <h2>FilingPulse SEC EDGAR + GLEIF KYB Quant Kit — $${PRICING.kitUsd} (One-Time)</h2>
      <p>Zero-dependency ${manifest.totalFiles}-file production kit (${manifest.totalLines} lines): ASC 606 multi-tag XBRL 10-K normalizer, Form 4 + Form 144 insider cluster watcher, GLEIF LEI KYB screener, Python client, x402 Base USDC middleware, and 5-chain verifier.</p>
      <details style="margin:12px 0 16px;">
        <summary style="cursor:pointer;color:#38bdf8;font-weight:600;">Inspect included files (${manifest.totalFiles} files · ${manifest.totalLines} lines · 0 npm deps)</summary>
        <pre style="margin-top:10px;">${esc(manifest.files.map((f) => `${f.path} (${f.lines} lines, ${f.bytes} B)`).join("\n"))}</pre>
      </details>
      <div class="cta-row" style="margin-bottom:16px;">
        <a class="btn btn-primary" href="${esc(PAYPAL_KIT_URL)}" target="_blank" rel="noopener">Pay $29 via PayPal</a>
        <a class="btn btn-secondary" href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">WeChat / Alipay / Multi-Chain Portal</a>
        <a class="btn btn-secondary" href="https://sovereign-ai.psyverse.fun" target="_blank" rel="noopener">Unlock All 18 Kits for $59</a>
      </div>
      <p><strong>Instant 5-Chain Crypto Checkout (0% Fee):</strong> Send <code>$${PRICING.kitUsd} USDC or USDT</code> on Base, Arbitrum, Polygon, Ethereum, or Optimism to <code>${esc(PAY_TO_ADDRESS)}</code> (<code>${esc(ENS_NAME)}</code>) and paste your txHash:</p>
      <div class="form-grid">
        <div>
          <label for="chain">Network</label>
          <select id="chain">
            <option value="base">Base Mainnet (USDC)</option>
            <option value="arbitrum">Arbitrum One (USDC / USDT)</option>
            <option value="polygon">Polygon PoS (USDC / USDT)</option>
            <option value="ethereum">Ethereum Mainnet (USDC / USDT)</option>
            <option value="optimism">Optimism (USDC / USDT)</option>
          </select>
        </div>
        <div>
          <label for="txHash">Transaction Hash (0x...)</label>
          <input id="txHash" type="text" placeholder="0x..." />
        </div>
      </div>
      <button class="btn btn-primary" type="button" onclick="verifyTx()">Verify On-Chain &amp; Download ZIP</button>
      <pre id="verifyResult">Awaiting transaction hash verification via public EVM JSON-RPC...</pre>
    </section>

    <section class="panel">
      <h2>Machine Endpoints, CLI &amp; Compliance Guides</h2>
      <p><strong>CLI / stdio MCP:</strong> <code>npx -y github:gewenbo01-debug/filingpulse-x402 --lookup NVDA</code> · <code>--stdio</code></p>
      <p><strong>Endpoints:</strong> <a href="/api/lookup?q=NVDA">/api/lookup</a> · <code>GET/POST /api/company-dossier</code> ($0.02 Base USDC) · <code>POST /mcp</code> · <a href="/llms.txt">/llms.txt</a> · <a href="/openapi.json">/openapi.json</a> · <a href="/.well-known/x402.json">/.well-known/x402.json</a></p>
      <ul>${guideLinks}</ul>
    </section>

    <footer>
      Built by <a href="https://github.com/gewenbo01-debug" target="_blank" rel="noopener">gewenbo.eth</a> · <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub Repo</a> · <a href="https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/filingpulse-x402" target="_blank" rel="noopener">Glama MCP Connector</a> · <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">Payment Portal</a>
    </footer>
  </div>
  <script>
    async function runLookup() {
      const q = document.getElementById('queryInput').value.trim() || 'NVDA';
      document.getElementById('shareLink').href = '/report?q=' + encodeURIComponent(q);
      const out = document.getElementById('lookupResult');
      out.textContent = 'Querying live SEC EDGAR + GLEIF LEI...';
      const res = await fetch('/api/lookup?q=' + encodeURIComponent(q));
      out.textContent = JSON.stringify(await res.json(), null, 2);
    }
    async function verifyTx() {
      const out = document.getElementById('verifyResult');
      out.textContent = 'Verifying on-chain receipt...';
      const res = await fetch('/api/verify-tx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chain: document.getElementById('chain').value,
          txHash: document.getElementById('txHash').value.trim()
        })
      });
      const data = await res.json();
      if (data.verified && data.downloadUrl) {
        out.innerHTML = 'VERIFIED! <a href="' + data.downloadUrl + '" style="color:#34d399;font-weight:700;">Download filingpulse-edgar-kyb-kit-v1.0.zip</a>';
      } else {
        out.textContent = JSON.stringify(data, null, 2);
      }
    }
  </script>
</body>
</html>`;
}

export function renderReportPage(report, baseUrl) {
  const name = esc(report?.secProfile?.name || report?.query || "Entity");
  const ticker = esc(report?.secProfile?.tickers?.[0] || report?.query || "NVDA");
  const cik = esc(report?.secProfile?.cik || "N/A");
  const lei = esc(report?.gleifKyb?.lei || "Not Found");
  const grade = esc(report?.riskAssessment?.grade || "A");
  const score = esc(report?.riskAssessment?.kybScore ?? 100);
  const fin = report?.xbrlFinancials || {};
  const rev = fmtUsd(fin?.revenue?.latest?.valUsd);
  const ni = fmtUsd(fin?.netIncome?.latest?.valUsd);
  const cash = fmtUsd(fin?.cash?.latest?.valUsd);
  const debt = fmtUsd(fin?.longTermDebt?.latest?.valUsd);
  const flagsHtml = (report?.riskAssessment?.flags || [])
    .map((f) => `<li><strong>[${esc(f.severity)}] ${esc(f.code)}</strong>: ${esc(f.detail)}</li>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${ticker} SEC EDGAR &amp; GLEIF KYB Report (${grade} ${score}/100) | ${esc(SERVICE_NAME)}</title>
  <meta name="description" content="Automated SEC EDGAR XBRL financials, Form 4 velocity, and GLEIF LEI verification report for ${name} (${ticker})." />
  <link rel="canonical" href="https://filingpulse.psyverse.fun/report?q=${encodeURIComponent(report?.query || "NVDA")}" />
  <meta property="og:image" content="https://filingpulse.psyverse.fun/og.png" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #07111e; color: #f8fafc; line-height: 1.6; }
    .wrap { max-width: 880px; margin: 0 auto; padding: 52px 20px 64px; }
    .panel { background: #0f1b2e; border: 1px solid #1e293b; border-radius: 12px; padding: 20px; margin: 16px 0; }
    a { color: #38bdf8; }
    code { color: #fbbf24; }
  </style>
</head>
<body>
  <div class="wrap">
    <p><a href="/">← Back to ${esc(SERVICE_NAME)}</a></p>
    <h1>${name} (${ticker}) — KYB Grade ${grade} (${score}/100)</h1>
    <p><img src="/badge.svg?q=${encodeURIComponent(report?.query || "NVDA")}" alt="FilingPulse Badge" /></p>
    <div class="panel">
      <h3>Official Identifiers</h3>
      <p>SEC CIK: <code>${cik}</code> · SIC: ${esc(report?.secProfile?.sicDescription || "N/A")} · State: ${esc(report?.secProfile?.stateOfIncorporation || "N/A")}</p>
      <p>GLEIF LEI: <code>${lei}</code> · Entity Status: ${esc(report?.gleifKyb?.entityStatus || "N/A")} · Registration: ${esc(report?.gleifKyb?.registrationStatus || "N/A")}</p>
    </div>
    <div class="panel">
      <h3>Latest 10-K XBRL Financial Snapshot &amp; 90d Filing Velocity</h3>
      <p>Revenue: <code>${rev}</code> · Net Income: <code>${ni}</code> · Cash: <code>${cash}</code> · Long-Term Debt: <code>${debt}</code></p>
      <p>90d Form 4 Insider Filings: <code>${esc(report?.secProfile?.velocity90d?.form4InsiderFilings ?? 0)}</code> · Form 144: <code>${esc(report?.secProfile?.velocity90d?.form144SaleNotices ?? 0)}</code> · 8-K Events: <code>${esc(report?.secProfile?.velocity90d?.form8KMaterialEvents ?? 0)}</code></p>
    </div>
    <div class="panel">
      <h3>KYB &amp; Filing Signals</h3>
      <ul>${flagsHtml}</ul>
    </div>
  </div>
</body>
</html>`;
}

export function renderGuidePage(guide, baseUrl) {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const faqHtml = guide.faqs
    .map((f) => `<div class="panel"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(guide.title)} | ${esc(SERVICE_NAME)}</title>
  <meta name="description" content="${esc(guide.description)}" />
  <link rel="canonical" href="https://filingpulse.psyverse.fun/guides/${esc(guide.slug)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:image" content="https://filingpulse.psyverse.fun/og.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="https://filingpulse.psyverse.fun/og.png" />
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #07111e; color: #f8fafc; line-height: 1.65; }
    .wrap { max-width: 820px; margin: 0 auto; padding: 52px 20px 64px; }
    .panel { background: #0f1b2e; border: 1px solid #1e293b; border-radius: 12px; padding: 20px; margin: 16px 0; }
    a { color: #38bdf8; }
    .btn { display: inline-block; background: #34d399; color: #052e16; padding: 11px 18px; border-radius: 10px; text-decoration: none; font-weight: 700; }
  </style>
</head>
<body>
  <div class="wrap">
    <p><a href="/">← Back to ${esc(SERVICE_NAME)}</a></p>
    <h1>${esc(guide.title)}</h1>
    <p>${esc(guide.description)}</p>
    ${faqHtml}
    <div class="panel">
      <h3>Deploy Zero-API-Key SEC EDGAR + GLEIF KYB Today</h3>
      <p>Run free lookups at <code>${esc(baseUrl)}/api/lookup?q=NVDA</code>, query full XBRL dossiers via x402 ($0.02 Base USDC), or grab the $29 Quant/KYB Kit ZIP.</p>
      <a class="btn" href="/#checkout">Get the $29 EDGAR + KYB Kit</a>
    </div>
  </div>
</body>
</html>`;
}
