import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const rpcPort = Number(process.env.DEMO_RPC_PORT ?? "8546");
const dashboardPort = Number(process.env.PORT ?? "4173");
const latestNumber = 12_345n;
const finalizedNumber = 12_343n;
const hex = (value) => "0x" + value.toString(16);
const hash = (char) => "0x" + char.repeat(64);
const baseFee = "0x3b9aca00"; // 1 gwei, simulated
const priorityFee = "0x3b9aca00"; // 1 gwei, simulated
const qmsGenesisHash = "0xd6cc3645464c52b28689279443579352b41211474f0ed14b1fb9115b341cc8dc";

const rpcServer = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  let request;
  try { request = JSON.parse(body); }
  catch {
    res.writeHead(400, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "invalid JSON" }));
    return;
  }
  const block = (number, suffix, includeFee = false) => ({
    number: hex(number),
    hash: hash(suffix),
    parentHash: hash("c"),
    timestamp: hex(1_797_000_000n),
    ...(includeFee ? { baseFeePerGas: baseFee, gasUsed: "0x5208", gasLimit: "0x1c9c380" } : {})
  });
  let result;
  switch (request.method) {
    case "eth_chainId": result = "0x4c18"; break;
    case "eth_blockNumber": result = hex(latestNumber); break;
    case "eth_getBlockByNumber": {
      const tag = request.params?.[0];
      if (tag === "0x0") result = { number: "0x0", hash: qmsGenesisHash };
      else if (tag === "latest") result = block(latestNumber, "a", true);
      else if (tag === "safe" || tag === "finalized") result = block(finalizedNumber, "b");
      else result = null;
      break;
    }
    case "eth_gasPrice": result = "0xb2d05e00"; break;
    case "eth_maxPriorityFeePerGas": result = priorityFee; break;
    case "eth_feeHistory": result = { oldestBlock: hex(latestNumber - 4n), baseFeePerGas: [baseFee, baseFee, baseFee, baseFee, baseFee, baseFee], gasUsedRatio: [0.42, 0.51, 0.48, 0.57, 0.45], reward: [[priorityFee], [priorityFee], [priorityFee], [priorityFee], [priorityFee]] }; break;
    default:
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ jsonrpc: "2.0", id: request.id, error: { code: -32601, message: "Method " + request.method + " not found in demo fixture" } }));
      return;
  }
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ jsonrpc: "2.0", id: request.id, result }));
});

await new Promise((resolve) => rpcServer.listen(rpcPort, "127.0.0.1", resolve));
console.log("Simulated QMS-like RPC fixture: http://127.0.0.1:" + rpcPort);
const dashboard = spawn(process.execPath, [join(here, "..", "server", "index.mjs")], {
  env: {
    ...process.env,
    HOST: "127.0.0.1",
    PORT: String(dashboardPort),
    QMS_RPC_URL: "http://127.0.0.1:" + rpcPort,
    CHAINASSURE_MODE: "demo"
  },
  stdio: "inherit"
});

const shutdown = () => {
  dashboard.kill("SIGTERM");
  rpcServer.close();
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
dashboard.on("exit", (code) => {
  rpcServer.close();
  process.exitCode = code ?? 0;
});
