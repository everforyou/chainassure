export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export interface RpcErrorPayload {
  code: number;
  message: string;
  data?: JsonValue;
}

export interface RpcResponse<T> {
  jsonrpc: "2.0";
  id: number;
  result?: T;
  error?: RpcErrorPayload;
}

export interface RpcBlock {
  number: string;
  hash: string;
  parentHash?: string;
  timestamp?: string;
  baseFeePerGas?: string;
  gasUsed?: string;
  gasLimit?: string;
  [key: string]: unknown;
}

export interface QmsClientOptions {
  rpcUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export type CheckStatus = "pass" | "warn" | "fail" | "info";

export interface DiagnosticCheck {
  id: string;
  title: string;
  status: CheckStatus;
  summary: string;
  detail?: string | undefined;
}

export interface DiagnosticReport {
  network: {
    name: string;
    chainId: string | null;
    expectedChainId: string;
    expectedGenesisHash: string;
    genesisMetadataCommit: string;
    rpcUrl: string;
    checkedAt: string;
  };
  blocks: {
    genesis: RpcBlock | null;
    latest: RpcBlock | null;
    safe: RpcBlock | null;
    finalized: RpcBlock | null;
    finalityGap: number | null;
  };
  fees: {
    gasPrice: string | null;
    priorityFee: string | null;
    baseFee: string | null;
    suggestedMaxFee: string | null;
    source: string;
  };
  checks: DiagnosticCheck[];
  overall: CheckStatus;
}
