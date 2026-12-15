import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { QMS_TESTNET, QmsRpcClient, verifyIndependentNode } from "../dist/index.js";

const hash = (letter) => "0x" + letter.repeat(64);
const block = (height, letter) => ({
  number: "0x" + height.toString(16),
  hash: hash(letter),
  timestamp: "0x693f0000",
  baseFeePerGas: "0x7"
});

async function startNode({ latest = 120, finalized = 118, syncing = false, genesisHash = QMS_TESTNET.genesisBlockHash, commonHash = "b" } = {}) {
  const server = createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/eth/v1/node/syncing") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ data: { is_syncing: syncing, sync_distance: "0" } }));
      return;
    }
    let body = "";
    for await (const chunk of req) body += chunk;
    const request = JSON.parse(body);
    let result;
    if (request.method === "eth_chainId") result = "0x4c18";
    else if (request.method === "eth_blockNumber") result = "0x" + latest.toString(16);
    else if (request.method === "eth_getBlockByNumber") {
      const tag = request.params[0];
      if (tag === "0x0") result = { number: "0x0", hash: genesisHash };
      else if (tag === "latest") result = block(latest, "a");
      else if (tag === "safe" || tag === "finalized") result = block(finalized, commonHash);
      else {
        const height = Number(BigInt(tag));
        result = height === 0 ? { number: "0x0", hash: genesisHash } : block(height, commonHash);
      }
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ jsonrpc: "2.0", id: request.id, result }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const url = "http://127.0.0.1:" + address.port;
  return { server, url, client: new QmsRpcClient({ rpcUrl: url }) };
}

test("independent node verification passes local sync, chain and genesis checks", async () => {
  const node = await startNode();
  try {
    const report = await verifyIndependentNode({ localClient: node.client, casimirApiUrl: node.url });
    assert.equal(report.mode, "local-only");
    assert.equal(report.overall, "pass");
    assert.equal(report.local.syncing, false);
    assert.equal(report.local.finalityGap, "2");
    assert.equal(report.checks.find((item) => item.id === "local-genesis").status, "pass");
    assert.equal(report.checks.find((item) => item.id === "casimir-sync").status, "pass");
  } finally {
    await new Promise((resolve) => node.server.close(resolve));
  }
});

test("independent node verification fails while Casimir is syncing", async () => {
  const node = await startNode({ syncing: true });
  try {
    const report = await verifyIndependentNode({ localClient: node.client, casimirApiUrl: node.url });
    assert.equal(report.overall, "fail");
    assert.equal(report.checks.find((item) => item.id === "casimir-sync").status, "fail");
  } finally {
    await new Promise((resolve) => node.server.close(resolve));
  }
});

test("independent node verification fails on a different genesis", async () => {
  const node = await startNode({ genesisHash: hash("f") });
  try {
    const report = await verifyIndependentNode({ localClient: node.client, casimirApiUrl: node.url });
    assert.equal(report.overall, "fail");
    assert.equal(report.checks.find((item) => item.id === "local-genesis").status, "fail");
  } finally {
    await new Promise((resolve) => node.server.close(resolve));
  }
});

test("cross-provider verification compares the same common finalized height", async () => {
  const local = await startNode({ latest: 120, finalized: 118, commonHash: "b" });
  const reference = await startNode({ latest: 121, finalized: 119, commonHash: "b" });
  try {
    const report = await verifyIndependentNode({
      localClient: local.client,
      casimirApiUrl: local.url,
      referenceClient: reference.client
    });
    assert.equal(report.mode, "cross-provider");
    assert.equal(report.overall, "pass");
    assert.equal(report.commonFinalizedHeight, "118");
    assert.equal(report.checks.find((item) => item.id === "finalized-hash-parity").status, "pass");
  } finally {
    await Promise.all([
      new Promise((resolve) => local.server.close(resolve)),
      new Promise((resolve) => reference.server.close(resolve))
    ]);
  }
});

test("cross-provider verification fails when common finalized hashes differ", async () => {
  const local = await startNode({ latest: 120, finalized: 118, commonHash: "b" });
  const reference = await startNode({ latest: 120, finalized: 118, commonHash: "c" });
  try {
    const report = await verifyIndependentNode({
      localClient: local.client,
      casimirApiUrl: local.url,
      referenceClient: reference.client
    });
    assert.equal(report.overall, "fail");
    assert.equal(report.checks.find((item) => item.id === "finalized-hash-parity").status, "fail");
  } finally {
    await Promise.all([
      new Promise((resolve) => local.server.close(resolve)),
      new Promise((resolve) => reference.server.close(resolve))
    ]);
  }
});
