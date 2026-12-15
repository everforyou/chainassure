import { QMS_TESTNET } from "./constants.js";
import type { JsonValue, QmsClientOptions, RpcBlock, RpcResponse } from "./types.js";

export class QmsRpcError extends Error {
  readonly code: number | undefined;
  readonly data: JsonValue | undefined;
  readonly httpStatus: number | undefined;

  constructor(message: string, options: { code?: number | undefined; data?: JsonValue | undefined; httpStatus?: number | undefined } = {}) {
    super(message);
    this.name = "QmsRpcError";
    this.code = options.code;
    this.data = options.data;
    this.httpStatus = options.httpStatus;
  }
}

export class QmsRpcClient {
  readonly rpcUrl: string;
  readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;
  private requestId = 0;

  constructor(options: QmsClientOptions = {}) {
    this.rpcUrl = options.rpcUrl ?? QMS_TESTNET.rpcUrl;
    this.timeoutMs = options.timeoutMs ?? 8_000;
    this.fetchImpl = options.fetchImpl ?? fetch;

    let parsed: URL;
    try {
      parsed = new URL(this.rpcUrl);
    } catch {
      throw new TypeError(`Invalid RPC URL: ${this.rpcUrl}`);
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new TypeError("RPC URL must use http or https.");
    }
    if (parsed.username || parsed.password) {
      throw new TypeError("RPC URL must not embed credentials. Use an environment variable or provider configuration instead.");
    }
    if (!Number.isInteger(this.timeoutMs) || this.timeoutMs < 100 || this.timeoutMs > 120_000) {
      throw new RangeError("timeoutMs must be an integer between 100 and 120000.");
    }
  }

  async request<T = JsonValue>(method: string, params: JsonValue[] = []): Promise<T> {
    const id = ++this.requestId;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.fetchImpl(this.rpcUrl, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
        signal: controller.signal
      });
      if (!response.ok) {
        throw new QmsRpcError(`RPC HTTP ${response.status} ${response.statusText}`.trim(), { httpStatus: response.status });
      }
      let payload: RpcResponse<T>;
      try {
        payload = await response.json() as RpcResponse<T>;
      } catch {
        throw new QmsRpcError("RPC returned invalid JSON.");
      }
      if (payload.jsonrpc !== "2.0" || payload.id !== id) {
        throw new QmsRpcError("RPC response envelope did not match the request.");
      }
      if (payload.error) {
        throw new QmsRpcError(payload.error.message, { code: payload.error.code, data: payload.error.data });
      }
      if (!("result" in payload)) {
        throw new QmsRpcError("RPC response did not contain a result.");
      }
      return payload.result as T;
    } catch (error) {
      if (error instanceof QmsRpcError) throw error;
      if (controller.signal.aborted) {
        throw new QmsRpcError(`RPC request timed out after ${this.timeoutMs} ms.`);
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new QmsRpcError(`RPC request failed: ${message}`);
    } finally {
      clearTimeout(timeout);
    }
  }

  getChainId(): Promise<string> {
    return this.request<string>("eth_chainId");
  }

  getBlockNumber(): Promise<string> {
    return this.request<string>("eth_blockNumber");
  }

  getBlock(tag: "latest" | "safe" | "finalized" | string): Promise<RpcBlock | null> {
    return this.request<RpcBlock | null>("eth_getBlockByNumber", [tag, false]);
  }

  getGasPrice(): Promise<string> {
    return this.request<string>("eth_gasPrice");
  }

  getMaxPriorityFeePerGas(): Promise<string> {
    return this.request<string>("eth_maxPriorityFeePerGas");
  }

  getFeeHistory(blockCount = "0x5"): Promise<JsonValue> {
    return this.request<JsonValue>("eth_feeHistory", [blockCount, "latest", [25, 50, 75]]);
  }
}
