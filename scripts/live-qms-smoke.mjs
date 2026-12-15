import { QMS_TESTNET, QmsRpcClient, hexToBigInt } from "../dist/index.js";

if (process.env.QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED !== "true") {
  console.error("Blocked: this script makes automated requests to the QMS public RPC. Obtain written QMS permission for this request pattern, then set QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true.");
  process.exit(2);
}

const client = new QmsRpcClient({ rpcUrl: QMS_TESTNET.rpcUrl, timeoutMs: 15_000 });
const observations = [];
const startedAt = new Date().toISOString();

async function call(method, params = []) {
  const start = Date.now();
  const result = await client.request(method, params);
  observations.push({ method, latencyMs: Date.now() - start });
  return result;
}

function blockSummary(block) {
  if (!block || typeof block.number !== "string" || typeof block.hash !== "string") return null;
  const n = hexToBigInt(block.number);
  const timestamp = hexToBigInt(block.timestamp);
  return {
    numberHex: block.number,
    number: n === null ? null : n.toString(),
    hash: block.hash,
    timestamp: timestamp === null ? null : new Date(Number(timestamp) * 1000).toISOString(),
    baseFeePerGas: block.baseFeePerGas ?? null
  };
}

function validBlock(block) {
  return Boolean(
    block &&
    /^0x[0-9a-f]+$/i.test(block.number ?? "") &&
    /^0x[0-9a-f]{64}$/i.test(block.hash ?? "")
  );
}

const checks = [];
const add = (id, status, summary, detail) => checks.push({ id, status, summary, ...(detail ? { detail } : {}) });

try {
  const chainId = await call("eth_chainId");
  if (chainId !== QMS_TESTNET.chainIdHex) {
    add("chain-id", "fail", "Unexpected chain ID; stopped before further queries.", "Expected " + QMS_TESTNET.chainIdHex + "; received " + String(chainId));
    throw new Error("QMS chain identity check failed.");
  }
  add("chain-id", "pass", "RPC reports QMS Testnet chain ID 19480.");

  const networkVersion = await call("net_version");
  add("network-version", networkVersion === String(QMS_TESTNET.chainId) ? "pass" : "warn",
    networkVersion === String(QMS_TESTNET.chainId) ? "net_version agrees with chain ID." : "net_version differs from chain ID; review client/provider semantics.",
    "net_version=" + String(networkVersion));

  const gatewayClientVersion = await call("web3_clientVersion");
  add("client-version", "info",
    "dRPC returned gateway-side client-version metadata; this method is processed at the proxy layer and does not identify the QMS upstream execution-client build.",
    "web3_clientVersion=" + String(gatewayClientVersion));

  const genesis = await call("eth_getBlockByNumber", ["0x0", false]);
  const genesisMatches = validBlock(genesis) && genesis.hash.toLowerCase() === QMS_TESTNET.genesisBlockHash.toLowerCase();
  add("genesis", genesisMatches ? "pass" : "fail",
    genesisMatches ? "Genesis block hash matches QMS's official node-bundle metadata." : "Genesis block does not match the pinned official QMS metadata.",
    "Expected " + QMS_TESTNET.genesisBlockHash + "; received " + String(genesis?.hash ?? "null") + "; metadata commit " + QMS_TESTNET.genesisMetadataCommit);

  const latest = await call("eth_getBlockByNumber", ["latest", false]);
  const safe = await call("eth_getBlockByNumber", ["safe", false]);
  const finalized = await call("eth_getBlockByNumber", ["finalized", false]);

  add("latest-block", validBlock(latest) ? "pass" : "fail",
    validBlock(latest) ? "Latest block has a valid number and 32-byte hash." : "Latest block response is malformed or null.");

  const safeFinalizedMatch = validBlock(safe) && validBlock(finalized) &&
    safe.number === finalized.number && safe.hash.toLowerCase() === finalized.hash.toLowerCase();
  add("finality-alias", safeFinalizedMatch ? "pass" : "warn",
    safeFinalizedMatch ? "safe and finalized identify the same block, matching QMS documentation." : "safe and finalized did not match in this sample; a finality advance between calls or a behavior change may explain it.",
    "safe=" + String(safe?.number ?? "null") + "; finalized=" + String(finalized?.number ?? "null"));

  const latestN = validBlock(latest) ? hexToBigInt(latest.number) : null;
  const finalizedN = validBlock(finalized) ? hexToBigInt(finalized.number) : null;
  const finalityOrdered = latestN !== null && finalizedN !== null && finalizedN <= latestN;
  add("finality-order", finalityOrdered ? "pass" : "fail",
    finalityOrdered ? "Finalized height is not ahead of latest." : "Finalized height is unavailable or ahead of latest.",
    latestN !== null && finalizedN !== null ? "Finality gap=" + (latestN - finalizedN).toString() + " blocks." : undefined);

  const gasPrice = await call("eth_gasPrice");
  const priorityFee = await call("eth_maxPriorityFeePerGas");
  const feeHistory = await call("eth_feeHistory", ["0x5", "latest", [25, 50, 75]]);
  const feesValid = hexToBigInt(gasPrice) !== null && hexToBigInt(priorityFee) !== null &&
    Array.isArray(feeHistory?.baseFeePerGas) && Array.isArray(feeHistory?.gasUsedRatio);
  add("fee-rpc", feesValid ? "pass" : "warn",
    feesValid ? "EIP-1559 gasPrice, priority-fee and fee-history methods returned valid structures." : "One or more fee methods returned an unexpected value.");

  const baseFee = validBlock(latest) ? hexToBigInt(latest.baseFeePerGas) : null;
  const priority = hexToBigInt(priorityFee);
  const observedGasPrice = hexToBigInt(gasPrice);
  if (baseFee !== null && priority !== null && observedGasPrice !== null) {
    const expectedGasPrice = baseFee * 2n + priority;
    add("fee-formula", observedGasPrice === expectedGasPrice ? "pass" : "warn",
      observedGasPrice === expectedGasPrice ? "eth_gasPrice matches 2 × latest base fee + suggested priority fee." : "Fee formula differed; latest block and fee suggestions may have changed between RPC calls.",
      "observed=" + observedGasPrice.toString() + "; calculated=" + expectedGasPrice.toString());
  } else {
    add("fee-formula", "warn", "Could not compare the documented fee formula because one or more fee fields were unavailable.");
  }

  const failures = checks.filter((item) => item.status === "fail");
  const report = {
    product: "ChainAssure",
    mode: "live-read-only",
    startedAt,
    completedAt: new Date().toISOString(),
    network: {
      name: QMS_TESTNET.name,
      rpcUrl: QMS_TESTNET.rpcUrl,
      expectedChainId: QMS_TESTNET.chainId,
      genesisMetadataCommit: QMS_TESTNET.genesisMetadataCommit
    },
    observed: {
      chainId,
      networkVersion,
      gatewayClientVersion,
      genesis: blockSummary(genesis),
      latest: blockSummary(latest),
      safe: blockSummary(safe),
      finalized: blockSummary(finalized),
      finalityGap: latestN !== null && finalizedN !== null ? (latestN - finalizedN).toString() : null,
      gasPrice,
      priorityFee,
      feeHistory
    },
    requestCount: observations.length,
    requestLatencies: observations,
    checks,
    overall: failures.length ? "fail" : checks.some((item) => item.status === "warn") ? "warn" : "pass",
    safety: "Read-only JSON-RPC methods only. No signing, transaction submission, deployment, wallet access, or faucet interaction."
  };

  console.log(JSON.stringify(report, null, 2));
  if (failures.length) process.exitCode = 1;
} catch (error) {
  console.error(JSON.stringify({
    product: "ChainAssure",
    mode: "live-read-only",
    startedAt,
    completedAt: new Date().toISOString(),
    requestCount: observations.length,
    requestLatencies: observations,
    checks,
    error: error instanceof Error ? error.message : String(error),
    note: "No transaction, signing, deployment, wallet, or faucet methods are used."
  }, null, 2));
  process.exitCode = 1;
}
