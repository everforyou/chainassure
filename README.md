# ChainAssure

**Independent developer tooling prototype for QMS Testnet 2.**

ChainAssure is a read-only diagnostics and integration-assurance toolkit. It checks QMS chain identity using both chain ID and the independently published genesis-block hash, latest/safe/finalized block behavior, EIP-1559 fee methods, and documented QMS-specific EVM compatibility constraints. It includes a TypeScript SDK, CLI, local dashboard, deterministic tests, and a one-shot live RPC smoke test.

> This is an independent prototype. It is not affiliated with, endorsed by, or an official product of QMS Network.

## Why this exists

QMS is EVM-compatible, but its current testnet documents several integration details that application teams should handle explicitly: type-3 blob transactions are unsupported, safe and finalized are aliases, fee estimation needs care under load, block production is probabilistic, and PREVRANDAO returns zero. ChainAssure turns these details into repeatable checks and developer-facing guidance.

ChainAssure also checks the genesis hash pinned in the official [QMS node-bundle repository](https://github.com/qmsfinance/qms-testnet/blob/d50a8e66c938e6df03655bae56a0f7d64d5f15c6/metadata/el_genesis_block_hash.txt). Chain ID alone does not distinguish a testnet reset or a misconfigured endpoint.

## Safety

- Read-only JSON-RPC methods only.
- No wallet connection, private keys, seed phrases, signing, transaction submission, token transfers, or deployment.
- Dashboard binds to 127.0.0.1 by default.
- Default RPC is QMS's shared, rate-limited public testnet endpoint. QMS documents it for development/testing, not production.
- The live smoke test is a bounded one-shot check; it is not scheduled and does not continuously poll QMS.
- Respect QMS Terms of Use and dRPC rate limits. Do not run repeated automated checks against the shared public endpoint without confirming permission and acceptable request limits.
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

Run a read-only diagnostic:

```bash
npm run doctor
```

JSON output:

```bash
npm run doctor -- --json
```

Use a different RPC endpoint:

```bash
QMS_RPC_URL=https://your-rpc.example npm run doctor
# or
node bin/chainassure.mjs doctor --rpc https://your-rpc.example
```

Run the bounded live QMS Testnet verification once:

```bash
npm run live:smoke
```

This makes a small number of read-only JSON-RPC requests to the official QMS public endpoint. It verifies chain ID, genesis hash, block/finality behavior, and fee methods. It does not send transactions. Do not schedule it or increase its request frequency without checking QMS's terms and endpoint limits.

Show the documented compatibility profile:

```bash
npm run compat
```

Monitor latest/finalized progress:

```bash
node bin/chainassure.mjs monitor --interval 15000 --stall-after 60000
```

Use continuous monitoring only against an endpoint whose terms and rate limits permit it; QMS's public endpoint is shared and rate-limited.

Start the local dashboard against the live public testnet RPC (requires network access):

```bash
npm run dashboard
# open http://127.0.0.1:4173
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
| Faucet | https://faucet.testnet.qms.finance |

The expected genesis hash is pinned to official QMS node-bundle metadata commit `d50a8e66c938e6df03655bae56a0f7d64d5f15c6`. Update it only after reviewing a new official QMS node-bundle release.

## Commands

| Command | Purpose |
|---|---|
| doctor | Run read-only network, genesis, finality and fee diagnostics |
| live:smoke | Run a bounded one-shot live RPC verification |
| compat | Print QMS's documented compatibility profile |
| monitor | Poll latest/finalized blocks; use only where permitted |

## Current limitations

- The live RPC check verifies a point-in-time response from dRPC's public endpoint; it does not independently verify consensus or the upstream client binary.
- The live smoke workflow is manual-dispatch only after the initial one-off verification.
- The monitor command is a simple single-process observer, not a production alerting service.
- Fee suggestions are informational. They are not transaction simulation or a guarantee of inclusion.
- Gas headroom is configurable; the 20% default reflects an example in QMS documentation, not a universal rule.
- ERC-4337/PQ account integration is intentionally deferred until QMS publishes a stable specification.
- The compatibility profile and genesis hash must be reviewed when the network changes.

## Project documents

- [Architecture](docs/architecture.md)
- [QMS compatibility profile](docs/qms-compatibility.md)
- [Live Testnet evidence](docs/live-test-evidence.md)
- [Proposed paid pilot](docs/paid-pilot-proposal.md)
- [Builder application draft](docs/builder-application-draft.md)
- [QMS terms and commercial boundaries](docs/terms-and-commercial-boundaries.md)
- [Validation report](VALIDATION.md)

## Official references

- [QMS Network and RPC](https://docs.qms.finance/for-developers/network-and-rpc/)
- [QMS EVM Compatibility](https://docs.qms.finance/for-developers/evm-compatibility/)
- [QMS Run a Node](https://docs.qms.finance/for-developers/run-a-node/)
- [QMS node-bundle metadata](https://github.com/qmsfinance/qms-testnet)
- [QMS Testnet 2 and roadmap](https://qms.finance/news/testnet-2-post-quantum-security-and-the-road-to-mainnet)
- [dRPC proxy and verification documentation](https://drpc.org/docs/gettingstarted/verification)

## License

MIT. See LICENSE.
