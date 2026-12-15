# Architecture

## Scope

ChainAssure is a read-only EVM integration-assurance prototype with a QMS Testnet profile. It does not connect wallets, sign messages, submit transactions, deploy contracts, or manage keys.

## Components

- `src/rpc.ts`: dependency-free JSON-RPC 2.0 client with timeout, envelope validation, and structured RPC errors.
- `src/diagnostics.ts`: chain identity, pinned genesis identity, latest/safe/finalized block, and EIP-1559 fee checks.
- `src/fees.ts`: pure helpers for QMS's documented fee guidance and configurable gas headroom.
- `src/constants.ts`: QMS Testnet profile, official genesis metadata pin, and documented EVM compatibility matrix.
- `bin/chainassure.mjs`: `doctor`, `compat`, and `monitor` CLI commands.
- `scripts/live-qms-smoke.mjs`: bounded one-shot read-only RPC verification for a network-enabled runner.
- `server/index.mjs`: loopback-only dashboard server and same-origin JSON API.
- `demo/index.mjs`: simulated local JSON-RPC fixture for a clearly labeled offline demo.
- `public/`: responsive diagnostics UI.

## Identity model

ChainAssure requires both:
1. `eth_chainId == 0x4c18`.
2. `eth_getBlockByNumber("0x0", false).hash` equals the hash pinned in the official QMS node-bundle repository.

The genesis pin is tied to metadata commit `d50a8e66c938e6df03655bae56a0f7d64d5f15c6`. A mismatch may indicate a testnet reset or a wrong endpoint. It is a failure requiring review, not an automatic instruction to overwrite the pin.

## dRPC boundary

The public QMS RPC is operated by dRPC. dRPC documents that `web3_clientVersion` is processed at the proxy layer; the returned `Geth/v10.0.0/drpc` string is therefore gateway metadata, not proof of the upstream QMS execution-client build. QMS's node-bundle repository separately publishes its Reth and Casimir container tags.

## Trust and safety boundaries

1. The default endpoint is the public QMS Testnet RPC. QMS documents it as shared, rate-limited, and intended for development/testing, not production traffic.
2. The live smoke check is a bounded one-shot set of read-only calls. It is not scheduled. Do not increase its frequency without confirming QMS terms and provider limits.
3. The dashboard binds to `127.0.0.1` by default. Do not expose it publicly without authentication, rate limiting, TLS, and an explicit security review.
4. No private keys, seed phrases, API keys, or transaction signing are required.
5. Finality checks compare QMS's documented `safe` and `finalized` aliases. A mismatch is a warning that network behavior or documentation may have changed; it is not silently normalized.
6. Fee and gas recommendations are configurable starting points, not guarantees. Applications must apply their own transaction simulation and business-specific slippage/deadline checks.

## Deliberately deferred

- ERC-4337 smart-account integration until QMS publishes its final account specification and supported signature schemes.
- Production RPC provider failover until provider terms, health semantics, and credential handling are agreed.
- Automated transaction submission, wallet connection, or signing.
- Consensus-client or execution-client modifications; QMS's node clients are QMS-maintained forks distributed as container images.
