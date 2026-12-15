import { QMS_TESTNET } from "./constants.js";
import { hexToBigInt } from "./fees.js";
import type { JsonValue, RpcBlock } from "./types.js";

export type NodeVerificationStatus = "pass" | "warn" | "fail" | "info";

export interface NodeVerificationCheck {
  id: string;
  title: string;
  status: NodeVerificationStatus;
  summary: string;
  detail?: string;
}

export interface NodeRpcClient {
  readonly rpcUrl: string;
  getChainId(): Promise<string>;
  getBlock(tag: string): Promise<RpcBlock | null>;
  request<T = JsonValue>(method: string, params?: JsonValue[]): Promise<T>;
}

export interface IndependentNodeOptions {
  localClient: NodeRpcClient;
  casimirApiUrl?: string;
  referenceClient?: NodeRpcClient;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxLatestHeightDifference?: number;
}

export interface IndependentNodeReport {
  mode: "local-only" | "cross-provider";
  checkedAt: string;
  network: {
    name: string;
    expectedChainId: string;
    expectedGenesisHash: string;
    localRpcUrl: string;
    casimirApiUrl: string;
    referenceRpcUrl: string | null;
  };
  local: {
    chainId: string | null;
    genesis: RpcBlock | null;
    latest: RpcBlock | null;
    safe: RpcBlock | null;
    finalized: RpcBlock | null;
    syncing: boolean | null;
    finalityGap: string | null;
  };
  reference: {
    chainId: string | null;
    genesis: RpcBlock | null;
    latest: RpcBlock | null;
    finalized: RpcBlock | null;
  } | null;
  commonFinalizedHeight: string | null;
  checks: NodeVerificationCheck[];
  overall: "pass" | "warn" | "fail";
}

function validBlock(block: RpcBlock | null): block is RpcBlock {
  return Boolean(
    block &&
    /^0x[0-9a-f]+$/i.test(block.number ?? "") &&
    /^0x[0-9a-f]{64}$/i.test(block.hash ?? "")
  );
}

function asHeight(block: RpcBlock | null): bigint | null {
  return validBlock(block) ? hexToBigInt(block.number) : null;
}

function toBlockTag(height: bigint): string {
  return "0x" + height.toString(16);
}

function outcome(checks: NodeVerificationCheck[]): IndependentNodeReport["overall"] {
  if (checks.some((check) => check.status === "fail")) return "fail";
  if (checks.some((check) => check.status === "warn")) return "warn";
  return "pass";
}

async function readCasimirSyncStatus(
  baseUrl: string,
  fetchImpl: typeof fetch,
  timeoutMs: number
): Promise<{ isSyncing: boolean; detail: string }> {
  const url = new URL("/eth/v1/node/syncing", baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, {
      method: "GET",
      headers: { accept: "application/json" },
      signal: controller.signal
    });
    if (!response.ok) throw new Error("Casimir HTTP " + response.status + " " + response.statusText);
    const payload = await response.json() as {
      data?: { is_syncing?: unknown; sync_distance?: unknown };
      is_syncing?: unknown;
      sync_distance?: unknown;
    };
    const isSyncing = payload.data?.is_syncing ?? payload.is_syncing;
    if (typeof isSyncing !== "boolean") {
      throw new Error("Casimir syncing response did not contain a boolean is_syncing field.");
    }
    const syncDistance = payload.data?.sync_distance ?? payload.sync_distance;
    return {
      isSyncing,
      detail: syncDistance === undefined ? "Casimir is_syncing=" + isSyncing : "Casimir is_syncing=" + isSyncing + "; sync_distance=" + String(syncDistance)
    };
  } catch (error) {
    if (controller.signal.aborted) throw new Error("Casimir syncing request timed out after " + timeoutMs + " ms.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function verifyIndependentNode(options: IndependentNodeOptions): Promise<IndependentNodeReport> {
  const localClient = options.localClient;
  const casimirApiUrl = options.casimirApiUrl ?? "http://127.0.0.1:5052";
  const referenceClient = options.referenceClient;
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8_000;
  const maxLatestHeightDifference = BigInt(options.maxLatestHeightDifference ?? 5);
  const checks: NodeVerificationCheck[] = [];
  const add = (id: string, title: string, status: NodeVerificationStatus, summary: string, detail?: string) => {
    checks.push({ id, title, status, summary, ...(detail ? { detail } : {}) });
  };

  const localResults = await Promise.allSettled([
    localClient.getChainId(),
    localClient.getBlock("0x0"),
    localClient.getBlock("latest"),
    localClient.getBlock("safe"),
    localClient.getBlock("finalized")
  ]);
  const localValue = <T>(index: number): T | null => {
    const item = localResults[index];
    return item?.status === "fulfilled" ? item.value as T : null;
  };
  const localError = localResults.find((item) => item.status === "rejected");
  const localChainId = localValue<string>(0);
  const localGenesis = localValue<RpcBlock | null>(1);
  const localLatest = localValue<RpcBlock | null>(2);
  const localSafe = localValue<RpcBlock | null>(3);
  const localFinalized = localValue<RpcBlock | null>(4);

  add(
    "local-rpc",
    "Independent node RPC",
    localChainId && validBlock(localLatest) ? "pass" : "fail",
    localChainId && validBlock(localLatest) ? "The local Reth JSON-RPC endpoint answered chain and latest-block queries." : "The local Reth JSON-RPC endpoint did not return the required chain and latest-block data.",
    localError?.status === "rejected" ? (localError.reason instanceof Error ? localError.reason.message : String(localError.reason)) : undefined
  );
  add(
    "local-chain-id",
    "Local chain identity",
    localChainId === QMS_TESTNET.chainIdHex ? "pass" : "fail",
    localChainId === QMS_TESTNET.chainIdHex ? "Local node reports QMS Testnet chain ID 19480." : "Local node chain ID differs from the expected QMS Testnet chain ID.",
    "Expected " + QMS_TESTNET.chainIdHex + "; received " + String(localChainId)
  );
  const localGenesisMatches = validBlock(localGenesis) && localGenesis.hash.toLowerCase() === QMS_TESTNET.genesisBlockHash.toLowerCase();
  add(
    "local-genesis",
    "Local genesis identity",
    localGenesisMatches ? "pass" : "fail",
    localGenesisMatches ? "Local node block 0 matches the pinned official QMS node-bundle genesis hash." : "Local node block 0 does not match the pinned official QMS genesis hash.",
    "Expected " + QMS_TESTNET.genesisBlockHash + "; received " + String(localGenesis?.hash ?? "null")
  );

  let syncing: boolean | null = null;
  try {
    const status = await readCasimirSyncStatus(casimirApiUrl, fetchImpl, timeoutMs);
    syncing = status.isSyncing;
    add(
      "casimir-sync",
      "Casimir synchronization",
      syncing ? "fail" : "pass",
      syncing ? "Casimir reports that the independent node is still syncing; its data must not yet be treated as complete." : "Casimir reports is_syncing=false.",
      status.detail
    );
  } catch (error) {
    add(
      "casimir-sync",
      "Casimir synchronization",
      "fail",
      "Could not establish that the independent node has completed synchronization.",
      error instanceof Error ? error.message : String(error)
    );
  }

  const localLatestHeight = asHeight(localLatest);
  const localFinalizedHeight = asHeight(localFinalized);
  const localFinalityOrdered = localLatestHeight !== null && localFinalizedHeight !== null && localFinalizedHeight <= localLatestHeight;
  add(
    "local-finality-order",
    "Local finality ordering",
    localFinalityOrdered ? "pass" : "fail",
    localFinalityOrdered ? "The local finalized height is not ahead of the local latest height." : "Local latest/finalized block heights are missing or inconsistent.",
    localLatestHeight !== null && localFinalizedHeight !== null ? "Latest=" + localLatestHeight + "; finalized=" + localFinalizedHeight + "; gap=" + (localLatestHeight - localFinalizedHeight) : undefined
  );
  const safeFinalizedMatch = validBlock(localSafe) && validBlock(localFinalized) &&
    localSafe.number === localFinalized.number &&
    localSafe.hash.toLowerCase() === localFinalized.hash.toLowerCase();
  add(
    "local-finality-tags",
    "Local safe/finalized behavior",
    safeFinalizedMatch ? "pass" : "warn",
    safeFinalizedMatch ? "Local safe and finalized tags identify the same block, matching the documented QMS behavior." : "Local safe and finalized responses differ or are unavailable; review the current QMS release behavior.",
    "safe=" + String(localSafe?.number ?? "null") + "; finalized=" + String(localFinalized?.number ?? "null")
  );

  let reference: IndependentNodeReport["reference"] = null;
  let commonFinalizedHeight: string | null = null;
  if (!referenceClient) {
    add(
      "reference-parity",
      "Independent provider parity",
      "info",
      "Not requested. Local-only mode makes no external RPC calls."
    );
  } else {
    const referenceResults = await Promise.allSettled([
      referenceClient.getChainId(),
      referenceClient.getBlock("0x0"),
      referenceClient.getBlock("latest"),
      referenceClient.getBlock("finalized")
    ]);
    const referenceValue = <T>(index: number): T | null => {
      const item = referenceResults[index];
      return item?.status === "fulfilled" ? item.value as T : null;
    };
    const referenceChainId = referenceValue<string>(0);
    const referenceGenesis = referenceValue<RpcBlock | null>(1);
    const referenceLatest = referenceValue<RpcBlock | null>(2);
    const referenceFinalized = referenceValue<RpcBlock | null>(3);
    reference = {
      chainId: referenceChainId,
      genesis: referenceGenesis,
      latest: referenceLatest,
      finalized: referenceFinalized
    };
    add(
      "reference-chain-id",
      "Reference RPC chain identity",
      referenceChainId === QMS_TESTNET.chainIdHex ? "pass" : "fail",
      referenceChainId === QMS_TESTNET.chainIdHex ? "Reference RPC reports QMS Testnet chain ID 19480." : "Reference RPC chain ID differs from QMS Testnet.",
      "Expected " + QMS_TESTNET.chainIdHex + "; received " + String(referenceChainId)
    );
    const referenceGenesisMatches = validBlock(referenceGenesis) && referenceGenesis.hash.toLowerCase() === QMS_TESTNET.genesisBlockHash.toLowerCase();
    add(
      "reference-genesis",
      "Reference RPC genesis identity",
      referenceGenesisMatches ? "pass" : "fail",
      referenceGenesisMatches ? "Reference RPC block 0 matches the pinned QMS genesis hash." : "Reference RPC block 0 does not match the pinned QMS genesis hash."
    );

    const referenceLatestHeight = asHeight(referenceLatest);
    const referenceFinalizedHeight = asHeight(referenceFinalized);
    if (localLatestHeight !== null && referenceLatestHeight !== null) {
      const difference = localLatestHeight >= referenceLatestHeight ? localLatestHeight - referenceLatestHeight : referenceLatestHeight - localLatestHeight;
      add(
        "latest-height-parity",
        "Latest-height parity",
        difference <= maxLatestHeightDifference ? "pass" : "warn",
        difference <= maxLatestHeightDifference ? "Local and reference latest heights are within the configured tolerance." : "Local and reference latest heights differ by more than the configured tolerance.",
        "Local=" + localLatestHeight + "; reference=" + referenceLatestHeight + "; absolute difference=" + difference + "; tolerance=" + maxLatestHeightDifference
      );
    } else {
      add("latest-height-parity", "Latest-height parity", "warn", "Could not compare latest block heights.");
    }

    if (localFinalizedHeight !== null && referenceFinalizedHeight !== null) {
      const commonHeight = localFinalizedHeight < referenceFinalizedHeight ? localFinalizedHeight : referenceFinalizedHeight;
      commonFinalizedHeight = commonHeight.toString();
      const tag = toBlockTag(commonHeight);
      const [localAtHeight, referenceAtHeight] = await Promise.allSettled([
        localClient.getBlock(tag),
        referenceClient.getBlock(tag)
      ]);
      const localCommon = localAtHeight.status === "fulfilled" ? localAtHeight.value : null;
      const referenceCommon = referenceAtHeight.status === "fulfilled" ? referenceAtHeight.value : null;
      const parity = validBlock(localCommon) && validBlock(referenceCommon) &&
        localCommon.hash.toLowerCase() === referenceCommon.hash.toLowerCase();
      add(
        "finalized-hash-parity",
        "Common finalized-block hash parity",
        parity ? "pass" : "fail",
        parity ? "The independently synced node and reference RPC agree on the hash at common finalized height " + commonHeight + "." : "The independent node and reference RPC disagree or could not retrieve the same common finalized height.",
        "Height=" + commonHeight + "; local=" + String(localCommon?.hash ?? "unavailable") + "; reference=" + String(referenceCommon?.hash ?? "unavailable")
      );
    } else {
      add("finalized-hash-parity", "Common finalized-block hash parity", "fail", "Could not establish a common finalized height for cross-provider comparison.");
    }
  }

  return {
    mode: referenceClient ? "cross-provider" : "local-only",
    checkedAt: new Date().toISOString(),
    network: {
      name: QMS_TESTNET.name,
      expectedChainId: QMS_TESTNET.chainIdHex,
      expectedGenesisHash: QMS_TESTNET.genesisBlockHash,
      localRpcUrl: localClient.rpcUrl,
      casimirApiUrl,
      referenceRpcUrl: referenceClient?.rpcUrl ?? null
    },
    local: {
      chainId: localChainId,
      genesis: localGenesis,
      latest: localLatest,
      safe: localSafe,
      finalized: localFinalized,
      syncing,
      finalityGap: localLatestHeight !== null && localFinalizedHeight !== null ? (localLatestHeight - localFinalizedHeight).toString() : null
    },
    reference,
    commonFinalizedHeight,
    checks,
    overall: outcome(checks)
  };
}
