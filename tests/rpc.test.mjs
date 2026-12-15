import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { QmsRpcClient, QmsRpcError } from "../dist/index.js";

async function withRpc(handler, run) {
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    const payload = JSON.parse(body);
    const result = await handler(payload);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ jsonrpc: "2.0", id: payload.id, ...result }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try { await run(`http://127.0.0.1:${address.port}`); }
  finally { await new Promise((resolve) => server.close(resolve)); }
}

test("RPC client sends JSON-RPC 2.0 and returns the result", async () => {
  await withRpc(async (request) => {
    assert.equal(request.jsonrpc, "2.0");
    assert.equal(request.method, "eth_chainId");
    return { result: "0x4c18" };
  }, async (url) => {
    const client = new QmsRpcClient({ rpcUrl: url });
    assert.equal(await client.getChainId(), "0x4c18");
  });
});

test("RPC client surfaces JSON-RPC errors", async () => {
  await withRpc(async () => ({ error: { code: -32003, message: "transaction type not supported" } }), async (url) => {
    const client = new QmsRpcClient({ rpcUrl: url });
    await assert.rejects(() => client.getChainId(), (error) => error instanceof QmsRpcError && error.code === -32003);
  });
});

test("RPC client rejects credential-bearing and non-http URLs", () => {
  assert.throws(() => new QmsRpcClient({ rpcUrl: "https://user:pass@example.com" }), /must not embed credentials/);
  assert.throws(() => new QmsRpcClient({ rpcUrl: "file:///tmp/rpc" }), /http or https/);
});
