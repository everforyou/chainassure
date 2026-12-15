import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { QMS_TESTNET, QmsRpcClient, getDiagnostics } from "../dist/index.js";

const hash = (letter) => "0x" + letter.repeat(64);

async function startRpcServer(chainId = "0x4c18", genesisHash = QMS_TESTNET.genesisBlockHash) {
  const blocks = {
    "0x0": { number: "0x0", hash: genesisHash },
    latest: { number: "0x64", hash: hash("a"), baseFeePerGas: "0x3b9aca00" },
    safe: { number: "0x62", hash: hash("b") },
    finalized: { number: "0x62", hash: hash("b") }
  };
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    const request = JSON.parse(body);
    const responses = {
      eth_chainId: chainId,
      eth_getBlockByNumber: blocks[request.params[0]],
      eth_gasPrice: "0x77359400",
      eth_maxPriorityFeePerGas: "0x3b9aca00",
      eth_feeHistory: { baseFeePerGas: ["0x3b9aca00"], gasUsedRatio: [0.5] }
    };
    const result = responses[request.method];
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ jsonrpc: "2.0", id: request.id, result }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  return { server, url: "http://127.0.0.1:" + address.port };
}

test("full diagnostics work end-to-end against a local JSON-RPC server", async () => {
  const { server, url } = await startRpcServer();
  try {
    const report = await getDiagnostics(new QmsRpcClient({ rpcUrl: url }));
    assert.equal(report.overall, "pass");
    assert.equal(report.network.chainId, "0x4c18");
    assert.equal(report.blocks.genesis.hash, QMS_TESTNET.genesisBlockHash);
    assert.equal(report.blocks.finalityGap, 2);
    assert.equal(report.checks.find((item) => item.id === "finality-tags").status, "pass");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("full diagnostics reject a different chain even when RPC is otherwise healthy", async () => {
  const { server, url } = await startRpcServer("0x1");
  try {
    const report = await getDiagnostics(new QmsRpcClient({ rpcUrl: url }));
    assert.equal(report.overall, "fail");
    assert.equal(report.checks.find((item) => item.id === "chain-id").status, "fail");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("full diagnostics reject a different genesis even when chain ID matches", async () => {
  const { server, url } = await startRpcServer("0x4c18", "0x" + "f".repeat(64));
  try {
    const report = await getDiagnostics(new QmsRpcClient({ rpcUrl: url }));
    assert.equal(report.overall, "fail");
    assert.equal(report.checks.find((item) => item.id === "genesis").status, "fail");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
