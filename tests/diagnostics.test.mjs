import test from "node:test";
import assert from "node:assert/strict";
import { getDiagnostics, applyGasBuffer, recommendMaxFeePerGas, QMS_TESTNET } from "../dist/index.js";

const block = (number, hashSuffix, baseFeePerGas = "0x3b9aca00") => ({
  number: "0x" + number.toString(16),
  hash: "0x" + hashSuffix.repeat(64).slice(0, 64),
  baseFeePerGas
});

function mockClient(overrides = {}) {
  return {
    rpcUrl: QMS_TESTNET.rpcUrl,
    getChainId: async () => "0x4c18",
    getBlock: async (tag) => tag === "0x0"
      ? { number: "0x0", hash: QMS_TESTNET.genesisBlockHash }
      : tag === "latest" ? block(120, "a") : block(118, "b"),
    getGasPrice: async () => "0x77359400",
    getMaxPriorityFeePerGas: async () => "0x3b9aca00",
    getFeeHistory: async () => ({ baseFeePerGas: ["0x3b9aca00"] }),
    ...overrides
  };
}

test("diagnostics passes QMS chain and pinned genesis identity", async () => {
  const report = await getDiagnostics(mockClient());
  assert.equal(report.network.chainId, "0x4c18");
  assert.equal(report.blocks.genesis.hash, QMS_TESTNET.genesisBlockHash);
  assert.equal(report.checks.find((item) => item.id === "genesis").status, "pass");
  assert.equal(report.overall, "pass");
  assert.equal(report.blocks.finalityGap, 2);
  assert.equal(report.fees.suggestedMaxFee, "0xb2d05e00");
});

test("diagnostics fails on wrong chain ID", async () => {
  const report = await getDiagnostics(mockClient({ getChainId: async () => "0x1" }));
  assert.equal(report.overall, "fail");
  assert.equal(report.checks.find((item) => item.id === "chain-id").status, "fail");
});

test("diagnostics fails on a mismatched genesis hash", async () => {
  const report = await getDiagnostics(mockClient({
    getBlock: async (tag) => tag === "0x0"
      ? { number: "0x0", hash: "0x" + "f".repeat(64) }
      : tag === "latest" ? block(120, "a") : block(118, "b")
  }));
  assert.equal(report.overall, "fail");
  assert.equal(report.checks.find((item) => item.id === "genesis").status, "fail");
});

test("diagnostics warns if safe and finalized differ", async () => {
  const report = await getDiagnostics(mockClient({
    getBlock: async (tag) => tag === "0x0"
      ? { number: "0x0", hash: QMS_TESTNET.genesisBlockHash }
      : tag === "latest" ? block(120, "a") : tag === "safe" ? block(119, "c") : block(118, "b")
  }));
  assert.equal(report.checks.find((item) => item.id === "finality-tags").status, "warn");
  assert.equal(report.overall, "warn");
});

test("fee helpers apply QMS documented starting policies", () => {
  assert.equal(recommendMaxFeePerGas("0x3b9aca00", "0x3b9aca00"), "0xb2d05e00");
  assert.equal(applyGasBuffer("0x5208"), "0x6270");
  assert.equal(applyGasBuffer("0x5208", 0), "0x5208");
});
