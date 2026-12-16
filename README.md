# FilingPulse x402 · Live SEC EDGAR & GLEIF Corporate KYB Oracle
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-filingpulse-x402-d183bb53/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-filingpulse-x402-d183bb53)


Real-time U.S. SEC EDGAR (`submissions` + ASC 606-safe XBRL `companyfacts`), Form 4/144 insider disposition cluster velocity, and GLEIF LEI corporate KYB screening over REST, Streamable HTTP / `stdio` MCP, and Base USDC x402 (`$0.02/dossier`), plus the `$29` 8-file EDGAR + KYB Quant Kit ZIP.

## Links

- **Live:** [filingpulse.psyverse.fun](https://filingpulse.psyverse.fun)
- **GitHub:** [github.com/gewenbo01-debug/filingpulse-x402](https://github.com/gewenbo01-debug/filingpulse-x402)
- **Glama Connector:** [glama.ai/mcp/connectors/io.github.gewenbo01-debug/filingpulse-x402](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/filingpulse-x402)
- **Sovereign AI Bundle ($59):** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)

## Quick Start (CLI & stdio MCP)

```bash
# Live SEC + GLEIF lookup
npx -y github:gewenbo01-debug/filingpulse-x402 --lookup NVDA

# Full XBRL 10-K financials + Form 4 + GLEIF KYB dossier
npx -y github:gewenbo01-debug/filingpulse-x402 --dossier AAPL

# Local stdio MCP server (Claude Desktop / Cursor)
npx -y github:gewenbo01-debug/filingpulse-x402 --stdio
```

## Endpoints

- `GET /api/lookup?q=NVDA` — Free CIK, recent SEC filings, Form 4/144/8-K 90d counts, and GLEIF LEI status
- `GET` or `POST /api/company-dossier?q=NVDA` — Full ASC 606 XBRL 10-K financials + KYB risk dossier (`$0.02` Base USDC via x402)
- `POST /mcp` — Streamable HTTP MCP endpoint
- `GET /report?q=NVDA` & `GET /badge.svg?q=NVDA` — Shareable KYB report and README badge
- `POST /api/verify-tx` & `GET /api/download-kit` — 5-chain USDC/USDT verification for the `$29` Quant Kit ZIP

## About

Part of the [Psyverse](https://psyverse.fun) portfolio by [Gewenbo](https://psyverse.fun/payment).
