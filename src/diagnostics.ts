import { QMS_TESTNET } from "./constants.js";
import { hexToBigInt, recommendMaxFeePerGas } from "./fees.js";
import type { DiagnosticCheck, DiagnosticReport, RpcBlock } from "./types.js";
import type { QmsRpcClient } from "./rpc.js";

function blockNumber(block: RpcBlock | null): bigint | null {
  return block ? hexToBigInt(block.number) : null;
}

function outcome(checks: DiagnosticCheck[]): DiagnosticReport["overall"] {
  if (checks.some((check) => check.status === "fail")) return "fail";
  if (checks.some((check) => check.status === "warn")) return "warn";
  return "pass";
}

export async function getDiagnostics(client: QmsRpcClient): Promise<DiagnosticReport> {
  const checkedAt = new Date().toISOString();
  const settled = await Promise.allSettled([
    client.getChainId(),
    client.getBlock("latest"),
    client.getBlock("safe"),
    client.getBlock("finalized"),
    client.getGasPrice(),
    client.getMaxPriorityFeePerGas(),
    client.getFeeHistory()
  ]);
  const value = <T>(index: number): T | null => {
    const item = settled[index];
    return item?.status === "fulfilled" ? item.value as T : null;
  };
  const failure = (index: number): string | null => {
    const item = settled[index];
    return item?.status === "rejected" ? (item.reason instanceof Error ? item.reason.message : String(item.reason)) : null;
  };

  const chainId = value<string>(0);
  const latest = value<RpcBlock | null>(1);
  const safe = value<RpcBlock | null>(2);
  const finalized = value<RpcBlock | null>(3);
  const gasPrice = value<string>(4);
  const priorityFee = value<string>(5);
  const feeHistory = value<unknown>(6);
  const latestN = blockNumber(latest);
  const finalizedN = blockNumber(finalized);
  const finalityGap = latestN !== null && finalizedN !== null ? Number(latestN - finalizedN) : null;
  const baseFee = latest?.baseFeePerGas ?? null;
  const suggestedMaxFee = baseFee && priorityFee && hexToBigInt(baseFee) !== null && hexToBigInt(priorityFee) !== null ? recommendMaxFeePerGas(baseFee, priorityFee) : null;

  const checks: DiagnosticCheck[] = [];
  checks.push({
    id: "rpc", title: "RPC connectivity", status: chainId && latest ? "pass" : "fail",
    summary: chainId && latest ? "JSON-RPC responded to chain and block queries." : "One or more required RPC queries failed.",
    detail: failure(0) ?? failure(1) ?? undefined
  });
  checks.push({
    id: "chain-id", title: "Chain identity", status: chainId === QMS_TESTNET.chainIdHex ? "pass" : chainId ? "fail" : "warn",
    summary: chainId === QMS_TESTNET.chainIdHex ? "Connected to QMS Testnet (19480)." : chainId ? `Expected ${QMS_TESTNET.chainIdHex}; received ${chainId}.` : "Chain ID could not be read.",
    detail: failure(0) ?? undefined
  });
  checks.push({
    id: "finality-tags", title: "Finality tag behavior", status: safe && finalized ? (safe.number === finalized.number && safe.hash === finalized.hash ? "pass" : "warn") : "warn",
    summary: safe && finalized ? (safe.number === finalized.number && safe.hash === finalized.hash ? "safe and finalized resolve to the same block, as documented by QMS." : "safe and finalized returned different blocks; verify whether the network behavior or documentation changed.") : "Could not read both safe and finalized tags.",
    detail: failure(2) ?? failure(3) ?? undefined
  });
  checks.push({
    id: "finality-order", title: "Finality ordering", status: latestN !== null && finalizedN !== null ? (finalizedN <= latestN ? "pass" : "fail") : "warn",
    summary: latestN !== null && finalizedN !== null ? (finalizedN <= latestN ? `Finalized block is ${finalityGap} block(s) behind latest.` : "Finalized block is ahead of latest; this is inconsistent.") : "Latest/finalized block numbers unavailable."
  });
  checks.push({
    id: "fees", title: "EIP-1559 fee methods", status: gasPrice && priorityFee && feeHistory ? "pass" : "warn",
    summary: gasPrice && priorityFee && feeHistory ? "eth_gasPrice, eth_maxPriorityFeePerGas and eth_feeHistory responded." : "One or more fee methods did not respond.",
    detail: failure(4) ?? failure(5) ?? failure(6) ?? undefined
  });
  checks.push({
    id: "base-fee", title: "Latest block base fee", status: baseFee ? "pass" : "warn",
    summary: baseFee ? "Latest block exposes baseFeePerGas." : "No baseFeePerGas was available; explicit fee recommendation is unavailable."
  });
  checks.push({
    id: "blob-tx", title: "Blob transaction compatibility", status: "info",
    summary: "QMS documents type-3 blob transactions as unsupported. This read-only diagnostic does not submit a transaction."
  });

  return {
    network: { name: QMS_TESTNET.name, chainId, expectedChainId: QMS_TESTNET.chainIdHex, rpcUrl: client.rpcUrl, checkedAt },
    blocks: { latest, safe, finalized, finalityGap },
    fees: { gasPrice, priorityFee, baseFee, suggestedMaxFee, source: "Read-only eth_* RPC methods; max fee uses 2 × latest base fee + priority fee." },
    checks,
    overall: outcome(checks)
  };
}
