# ChainAssure

**Independent developer tooling prototype for QMS Testnet 2.**

ChainAssure is a read-only diagnostics and integration-assurance toolkit. It checks QMS chain identity using both chain ID and the independently published genesis-block hash, latest/safe/finalized block behavior, EIP-1559 fee methods, and documented QMS-specific EVM compatibility constraints. It includes a TypeScript SDK, CLI, local dashboard, deterministic tests, a one-shot live RPC smoke test, and an independent-node verification workflow.

> This is an independent prototype. It is not affiliated with, endorsed by, or an official product of QMS Network.

## Why this exists

QMS is EVM-compatible, but its current testnet documents several integration details that application teams should handle explicitly: type-3 blob transactions are unsupported, safe and finalized are aliases, fee estimation needs care under load, block production is probabilistic, and PREVRANDAO returns zero. ChainAssure turns these details into repeatable checks and developer-facing guidance.

ChainAssure also checks the genesis hash pinned in the official [QMS node-bundle repository](https://github.com/qmsfinance/qms-testnet/blob/d50a8e66c938e6df03655bae56a0f7d64d5f15c6/metadata/el_genesis_block_hash.txt). Chain ID alone does not distinguish a testnet reset or a misconfigured endpoint.

## Safety

- Read-only JSON-RPC methods only.
- No wallet connection, private keys, seed phrases, signing, transaction submission, token transfers, mining, or deployment.
- Dashboard binds to 127.0.0.1 by default.
- Default public RPC is shared, rate-limited, and intended for development/testing, not production.
- QMS Terms of Use restrict automated/scripted access except where expressly permitted. No further automated requests to the QMS public RPC should be made until QMS confirms in writing that the specific request pattern is permitted.
- Public-RPC CLI, dashboard, monitor, live-smoke and cross-provider paths are gated by `QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true`. Set this only after written QMS permission.
- Independent-node preflight does not pull images or start containers.
- Independent-node verification defaults to local-only RPC. Cross-provider public dRPC comparison requires explicit opt-in and written permission.
- No claim of protocol audit, cryptographic verification, or mainnet readiness.

## Requirements

- Node.js 20 or newer.
- TypeScript compiler (tsc) installed through the development dependency.
- No runtime npm dependencies.

## Quick start

```bash
npm install
npm test
```

Run a read-only diagnostic against a local QMS node (no public RPC access):

```bash
QMS_RPC_URL=http://127.0.0.1:8545 npm run doctor
```

After QMS gives written permission for this automated public-RPC request pattern, a one-shot public diagnostic may be run with:

```bash
QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true npm run doctor
```

Show the documented compatibility profile without network access:

```bash
npm run compat
```

## Independent QMS node verification

QMS publishes a non-mining Reth + Casimir node bundle. It requires at least 200 GB SSD, 2 CPU cores and 4 GB RAM; QMS recommends 4 cores and 8 GB RAM. The node verifies from genesis and has no snapshot sync.

First run a non-destructive hardware/runtime preflight:

```bash
node scripts/qms-node-preflight.mjs --node-dir "$HOME/qms-testnet"
```

If the preflight passes, clone the pinned official bundle:

```bash
git clone --branch bundle-2 --depth 1 https://github.com/qmsfinance/qms-testnet.git "$HOME/qms-testnet"
node scripts/qms-node-preflight.mjs --node-dir "$HOME/qms-testnet"
```

Only after the second preflight confirms the exact release, image tags, genesis hash, SSD and storage capacity:

```bash
cd "$HOME/qms-testnet"
openssl rand -hex 32 > jwt.hex
chmod 600 jwt.hex
docker compose up -d
docker compose logs -f
```

On macOS, QMS named volumes are stored in Docker Desktop's Linux VM disk image. Verify Docker Desktop → Settings → Resources → Advanced: the disk image must be on SSD storage, the backing volume must have at least 200 GB free, and the disk image size limit must be at least 200 GB.

After Casimir reports that it is no longer syncing, run local-only verification from the ChainAssure repository:

```bash
npm run node:verify
QMS_RPC_URL=http://127.0.0.1:8545 npm run doctor
```

These commands make read-only requests to localhost only. A cross-provider comparison with the public dRPC endpoint is blocked until QMS has given written permission for that automated request pattern. After permission, run:

```bash
QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true npm run node:verify -- --compare-public
```

The preflight and verification procedures are documented in [docs/independent-node-verification.md](docs/independent-node-verification.md). Do not claim independent node verification until a real node has completed sync and the required evidence is recorded.

## Live public-RPC verification

The live smoke script is gated. Only after QMS has confirmed in writing that this bounded automated request pattern is permitted:

```bash
QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true npm run live:smoke
```

This makes a small number of read-only JSON-RPC requests to the public QMS endpoint. It does not send transactions. Do not schedule it or increase its request frequency without checking QMS's terms and endpoint limits.

## Local dashboard

Use a local node without contacting the public endpoint:

```bash
QMS_RPC_URL=http://127.0.0.1:8545 npm run dashboard
# open http://127.0.0.1:4173
```

To use the public endpoint, first obtain written permission for the automated request pattern:

```bash
QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true npm run dashboard
```

Run a fully local simulated demonstration without contacting QMS:

```bash
npm run demo
# open http://127.0.0.1:4173
```

The demo dashboard clearly labels fixture data as simulated and not live QMS data. Its genesis hash is fixture data set to the expected value so the offline UI can exercise the identity check; it is not a live observation.

The dashboard uses read-only diagnostics and caches results for five seconds to reduce repeated calls to the shared public endpoint. Set PORT or QMS_RPC_URL to override defaults. Keep HOST=127.0.0.1 unless you have separately implemented authentication, TLS, and access controls.

## TypeScript SDK example

```ts
import { QmsRpcClient, getDiagnostics, applyGasBuffer } from "./dist/index.js";

const client = new QmsRpcClient();
const report = await getDiagnostics(client);
console.log(report.overall, report.blocks.finalized?.number);

// Example only: apply a 20% buffer to an eth_estimateGas result.
const gasLimit = applyGasBuffer("0x5208");
console.log(gasLimit);
```

## QMS network defaults

| Field | Value |
|---|---|
| Network | QMS Testnet |
| Chain ID | 19480 (0x4c18) |
| RPC | https://rpc.testnet.qms.finance |
| Expected genesis hash | 0xd6cc3645464c52b28689279443579352b41211474f0ed14b1fb9115b341cc8dc |
| Explorer | https://testnet.qmsscan.io |

The expected genesis hash is pinned to official QMS node-bundle metadata commit `d50a8e66c938e6df03655bae56a0f7d64d5f15c6`. Update it only after reviewing a new official QMS node-bundle release.

## Commands

| Command | Purpose |
|---|---|
| doctor | Read-only diagnostics; use local RPC or obtain written permission for public RPC |
| node:preflight | Check local resources, Docker, official bundle pins and storage; no containers started |
| node:verify | Verify a synchronized local Reth + Casimir node; local RPC only |
| node:verify -- --compare-public | Optional one-time public comparison; requires written permission and acknowledgement variable |
| live:smoke | Bounded one-shot public RPC check; requires written permission and acknowledgement variable |
| compat | Print the documented QMS compatibility profile |
| monitor | Poll latest/finalized progress; use local RPC or obtain written permission for public RPC |

## Current limitations

- Live public-RPC checks are point-in-time observations of the dRPC-operated endpoint; they do not independently verify consensus or the upstream client binary.
- Independent node sync has not yet been run; the current environment has insufficient disk space and no Docker/Podman daemon.
- The official node bundle is pinned to QMS release `bundle-2`; re-check the latest official release before a new node deployment.
- The live smoke workflow is manual-dispatch only and skipped unless the repository variable confirms written permission.
- The monitor command is a simple single-process observer, not a production alerting service.
- Fee suggestions are informational. They are not transaction simulation or a guarantee of inclusion.
- Gas headroom is configurable; the 20% default reflects an example in QMS documentation, not a universal rule.
- ERC-4337/PQ account integration is intentionally deferred until QMS publishes a stable specification.
- The compatibility profile and genesis hash must be reviewed when the network changes.

## Project documents

- [Architecture](docs/architecture.md)
- [QMS compatibility profile](docs/qms-compatibility.md)
- [Live Testnet evidence](docs/live-test-evidence.md)
- [Independent node verification](docs/independent-node-verification.md)
- [QMS permission-first outreach](docs/qms-permission-first-outreach.md)
- [Proposed paid pilot](docs/paid-pilot-proposal.md)
- [Builder application draft](docs/builder-application-draft.md)
- [QMS terms and commercial boundaries](docs/terms-and-commercial-boundaries.md)
- [Validation report](VALIDATION.md)

## Official references

- [QMS Network and RPC](https://docs.qms.finance/for-developers/network-and-rpc/)
- [QMS Run a Node](https://docs.qms.finance/for-developers/run-a-node/)
- [QMS EVM Compatibility](https://docs.qms.finance/for-developers/evm-compatibility/)
- [QMS node-bundle release bundle-2](https://github.com/qmsfinance/qms-testnet/releases/tag/bundle-2)
- [QMS Terms of Use](https://docs.qms.finance/terms-of-use/)
- [QMS Builder Program](https://qms.finance/builders-program)
- [dRPC proxy and verification documentation](https://drpc.org/docs/gettingstarted/verification)

## License

MIT. See LICENSE.
