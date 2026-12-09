import http from "node:http";
import { PORT } from "./src/config.js";
import { routeRequest } from "./src/router.js";

const server = http.createServer((req, res) => {
  routeRequest(req, res).catch((err) => {
    res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "internal_error", message: err?.message || "Unexpected error" }));
  });
});

server.listen(PORT, () => {
  console.log(`FilingPulse x402 listening on http://localhost:${PORT}`);
});
