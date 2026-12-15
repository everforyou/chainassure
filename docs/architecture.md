# Architecture

## Scope

ChainAssure is a read-only EVM integration-assurance prototype with a QMS Testnet profile. It does not connect wallets, sign messages, submit transactions, deploy contracts, mine, or manage keys.

## Components

- `src/rpc.ts`: dependency-free JSON-RPC 2.0 client with timeout, envelope validation, and structured RPC errors.
- `src/diagnostics.ts`: public RPC chain identity, pinned genesis identity, latest/safe/finalized block, and EIP-1559 fee checks.
- `src/node-verification.ts`: local Reth identity, Casimir sync-state, local finality and optional common-finalized-block parity against a reference RPC.
- `src/fees.ts`: pure helpers for QMS's documented fee guidance and configurable gas headroom.
- `src/constants.ts`: QMS Testnet profile, official genesis metadata pin, and documented EVM compatibility matrix.
- `bin/chainassure.mjs`: `doctor`, `compat`, and `monitor` CLI commands.
- `scripts/live-qms-smoke.mjs`: bounded one-shot read-only public RPC verification.
- `scripts/qms-node-preflight.mjs`: non-destructive local resource, Docker and official node-bundle preflight.
- `scripts/verify-independent-node.mjs`: manual local-node verification; public RPC parity requires explicit permission acknowledgement.
- `server/index.mjs`: loopback-only dashboard server and same-origin JSON API.
- `demo/index.mjs`: simulated local JSON-RPC fixture for a clearly labeled offline demo.
- `public/`: responsive diagnostics UI.

## Identity model

Public and local node checks require both:
1. `eth_chainId == 0x4c18`.
2. `eth_getBlockByNumber("0x0", false).hash` equals the hash pinned in the official QMS node-bundle repository.

The genesis pin is tied to metadata commit `d50a8e66c938e6df03655bae56a0f7d64d5f15c6`. A mismatch may indicate a testnet reset or a wrong endpoint. It is a failure requiring review, not an automatic instruction to overwrite the pin.

## Independent-node trust model

QMS's official node bundle pairs a QMS Reth execution client with a Casimir consensus client. The preflight pins the reviewed `bundle-2` release and verifies its image tags and genesis metadata. It does not pull images or start containers.

Local verification requires:
- Local Reth chain ID and block-0 hash to match the QMS pins.
- Casimir `/eth/v1/node/syncing` to report `is_syncing=false`.
- Local latest/finalized ordering to be consistent.
- QMS's documented `safe` and `finalized` behavior to be surfaced.

Optional cross-provider mode queries the public dRPC endpoint only when explicitly requested and after written permission is received. It compares the same common finalized block height from both endpoints, avoiding a false mismatch caused by finality advancing between sequential calls. This is an execution-layer consistency check, not an independent cryptographic proof of QMS consensus.

## dRPC boundary

The public QMS RPC is operated by dRPC. dRPC documents that `web3_clientVersion` is processed at the proxy layer; the returned `Geth/v10.0.0/drpc` string is therefore gateway metadata, not proof of the upstream QMS execution-client build. QMS's node-bundle repository separately publishes its Reth and Casimir container tags.

## Trust and safety boundaries

1. The default public endpoint is shared, rate-limited, and intended for development/testing, not production traffic.
2. QMS Terms of Use restrict automated/scripted access except where expressly permitted. Public-RPC CLI, dashboard, monitor and smoke-test paths are gated until written permission for the specific request pattern is obtained.
3. The live smoke check is a bounded one-shot set of read-only calls. It is not scheduled.
4. Independent-node preflight does not pull images, change Docker settings or start containers.
5. Local-node verification defaults to localhost only. Public dRPC comparison requires explicit permission acknowledgement and is one-shot.
6. The dashboard binds to `127.0.0.1` by default. Do not expose it publicly without authentication, rate limiting, TLS, and an explicit security review.
7. QMS requires 200 GB SSD for a node; Docker Desktop stores named volumes inside its Linux VM disk image, so its disk-image capacity and backing volume must be checked separately from host free space.
8. No private keys, seed phrases, API keys, wallet connections or transaction signing are required.
9. Fee and gas recommendations are configurable starting points, not guarantees.

## Deliberately deferred

- ERC-4337 smart-account integration until QMS publishes its final account specification and supported signature schemes.
- Production RPC provider failover until provider terms, health semantics and credential handling are agreed.
- Automated transaction submission, wallet connection or signing.
- Consensus-client or execution-client modifications; QMS's node clients are QMS-maintained forks distributed as container images.
