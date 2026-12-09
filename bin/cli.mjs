#!/usr/bin/env node
/**
 * FilingPulse x402 CLI & local stdio MCP server.
 */

import readline from "node:readline";
import { CANONICAL_URL } from "../src/config.js";
import { analyzeCompany } from "../src/edgar.js";
import { handleMcpRequest } from "../src/mcp.js";

const argv = process.argv.slice(2);

if (argv.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const msg = JSON.parse(trimmed);
      const out = await handleMcpRequest({ body: msg, baseUrl: CANONICAL_URL });
      if (out.status !== 204 && out.body) {
        process.stdout.write(JSON.stringify(out.body) + "\n");
      }
    } catch (err) {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } }) + "\n");
    }
  });
} else if (argv.includes("--dossier")) {
  const idx = argv.indexOf("--dossier");
  const q = argv[idx + 1] || "NVDA";
  analyzeCompany({ q, deep: true })
    .then((rep) => console.log(JSON.stringify(rep, null, 2)))
    .catch((err) => {
      console.error(JSON.stringify({ error: err.message }));
      process.exit(1);
    });
} else {
  const idx = argv.indexOf("--lookup");
  const q = idx >= 0 ? argv[idx + 1] || "NVDA" : "NVDA";
  analyzeCompany({ q, deep: false })
    .then((rep) => console.log(JSON.stringify(rep, null, 2)))
    .catch((err) => {
      console.error(JSON.stringify({ error: err.message }));
      process.exit(1);
    });
}
