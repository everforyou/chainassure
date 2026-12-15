import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { QMS_TESTNET, QmsRpcClient, getDiagnostics } from "../dist/index.js";

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, "..", "public");
const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? "4173");
const rpcUrl = process.env.QMS_RPC_URL ?? QMS_TESTNET.rpcUrl;
const rpcHostname = new URL(rpcUrl).hostname;
if (rpcHostname === "rpc.testnet.qms.finance" && process.env.QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED !== "true") {
  console.error("Blocked: the dashboard would make automated requests to the QMS public RPC. Obtain written QMS permission for this request pattern, then set QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true. For local-only use, set QMS_RPC_URL=http://127.0.0.1:8545.");
  process.exit(2);
}
const client = new QmsRpcClient({ rpcUrl, timeoutMs: Number(process.env.QMS_RPC_TIMEOUT_MS ?? "8000") });
let cachedReport = null;
let cachedAt = 0;
const cacheTtlMs = 5_000;
const assets = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]]
]);

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  if (req.method === "GET" && url.pathname === "/api/meta") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
    res.end(JSON.stringify({ mode: process.env.CHAINASSURE_MODE ?? "live", rpcUrl, network: QMS_TESTNET.name }));
    return;
  }
  if (req.method === "GET" && url.pathname === "/api/diagnostics") {
    try {
      const now = Date.now();
      if (!cachedReport || now - cachedAt >= cacheTtlMs) {
        cachedReport = await getDiagnostics(client);
        cachedAt = Date.now();
      }
      const report = cachedReport;
      res.writeHead(report.overall === "fail" ? 503 : 200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      res.end(JSON.stringify(report));
    } catch (error) {
      res.writeHead(502, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      res.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
    }
    return;
  }
  const asset = assets.get(url.pathname);
  if (req.method === "GET" && asset) {
    try {
      const body = await readFile(join(publicDir, asset[0]));
      const headers = { "content-type": asset[1], "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "x-frame-options": "DENY" };
      if (asset[0] === "index.html") headers["content-security-policy"] = "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'";
      res.writeHead(200, headers);
      res.end(body);
    } catch {
      res.writeHead(500);
      res.end("Asset unavailable");
    }
    return;
  }
  res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(port, host, () => {
  console.log(`ChainAssure dashboard: http://${host}:${port}`);
  console.log(`${process.env.CHAINASSURE_MODE === "demo" ? "SIMULATED RPC FIXTURE" : "Read-only RPC"}: ${rpcUrl}`);
  console.log("This server binds to loopback by default and does not submit transactions.");
});
