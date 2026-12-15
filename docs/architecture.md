# Architecture

## Scope

ChainAssure v0.1 is a read-only EVM integration-assurance prototype with a QMS Testnet profile. It does not connect wallets, sign messages, submit transactions, deploy contracts, or manage keys.

## Components

- `src/rpc.ts`: dependency-free JSON-RPC 2.0 client with timeout, envelope validation, and structured RPC errors.
- `src/diagnostics.ts`: concurrent chain identity, latest/safe/finalized block, and EIP-1559 fee checks.
- `src/fees.ts`: pure helpers for QMS's documented fee guidance and configurable gas headroom.
- `src/constants.ts`: QMS Testnet profile and documented EVM compatibility matrix.
- `bin/chainassure.mjs`: `doctor`, `compat`, and `monitor` CLI commands.
- `server/index.mjs`: loopback-only dashboard server and same-origin JSON API.
- `demo/index.mjs`: simulated local JSON-RPC fixture for a clearly labeled offline demo.
- `public/`: responsive diagnostics UI.

## Trust and safety boundaries

1. The default endpoint is the public QMS Testnet RPC. QMS documents it as shared, rate-limited, and intended for development/testing, not production traffic.
2. The dashboard binds to `127.0.0.1` by default. Do not expose it publicly without authentication, rate limiting, TLS, and an explicit security review.
3. No private keys, seed phrases, API keys, or transaction signing are required.
4. Finality checks compare QMS's documented `safe` and `finalized` aliases. A mismatch is a warning that the network behavior or documentation may have changed; it is not silently normalized.
5. Fee and gas recommendations are configurable starting points, not guarantees. Applications must apply their own transaction simulation and business-specific slippage/deadline checks.

## Deliberately deferred

- ERC-4337 smart-account integration until QMS publishes its final account specification and supported signature schemes.
- Production RPC provider failover until provider terms, health semantics, and credential handling are agreed.
- Automated transaction submission, wallet connection, or signing.
- Consensus-client or execution-client modifications; QMS's node clients are QMS-maintained forks distributed as container images.
