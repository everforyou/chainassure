# ChainAssure

**Independent developer tooling prototype for QMS Testnet 2.**

ChainAssure is a read-only diagnostics and integration-assurance toolkit. It checks QMS chain identity, latest/safe/finalized block behavior, EIP-1559 fee methods, and documented QMS-specific EVM compatibility constraints. It includes a TypeScript SDK, CLI, local dashboard, and deterministic tests.

> This is an independent prototype. It is not affiliated with, endorsed by, or an official product of QMS Network.

## Why this exists

QMS is EVM-compatible, but its current testnet documents several integration details that application teams should handle explicitly: type-3 blob transactions are unsupported, `safe` and `finalized` are aliases, fee estimation needs care under load, block production is probabilistic, and `PREVRANDAO` returns zero. ChainAssure turns these details into repeatable checks and developer-facing guidance.

## Safety

- Read-only JSON-RPC only.
- No wallet connection, private keys, seed phrases, signing, transaction submission, token transfers, or deployment.
- Dashboard binds to `127.0.0.1` by default.
- Default RPC is QMS's shared, rate-limited public testnet endpoint. QMS documents it for development/testing, not production.
- No claim of protocol audit, cryptographic verification, or mainnet readiness. Respect QMS/dRPC rate limits; the public RPC is for development and testing only.

## Requirements

- Node.js 20 or newer.
- TypeScript compiler (`tsc`) installed through the development dependency.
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

Show the documented compatibility profile:

```bash
npm run compat
```

Monitor latest/finalized progress:

```bash
node bin/chainassure.mjs monitor --interval 15000 --stall-after 60000
```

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

The demo dashboard clearly labels fixture data as simulated and not live QMS data.

The dashboard uses the same read-only diagnostics and caches results for five seconds to reduce repeated calls to the shared public endpoint. Set `PORT` or `QMS_RPC_URL` to override defaults. Keep `HOST=127.0.0.1` unless you have separately implemented authentication, TLS, and access controls.

## TypeScript SDK example

```ts
import { QmsRpcClient, getDiagnostics, applyGasBuffer } from "chainassure-qms-profile";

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
| Chain ID | `19480` (`0x4c18`) |
| RPC | `https://rpc.testnet.qms.finance` |
| Explorer | `https://testnet.qmsscan.io` |
| Faucet | `https://faucet.testnet.qms.finance` |

## Commands

| Command | Purpose |
|---|---|
| `doctor` | Run read-only network and fee diagnostics |
| `compat` | Print QMS's documented compatibility profile |
| `monitor` | Poll latest/finalized blocks and report progress |

## Current limitations

- Live RPC behavior was not exercised as part of the offline prototype build. Run `npm run doctor` from a network-enabled environment to verify the current endpoint.
- The `monitor` command is a simple single-process observer, not a production alerting service.
- Fee suggestions are informational. They are not transaction simulation or a guarantee of inclusion.
- Gas headroom is configurable; the 20% default reflects an example in QMS documentation, not a universal rule.
- ERC-4337/PQ account integration is intentionally deferred until QMS publishes a stable specification.
- The compatibility profile is sourced from official QMS documentation and must be reviewed when the network changes.

## Project documents

- [Architecture](docs/architecture.md)
- [QMS compatibility profile](docs/qms-compatibility.md)
- [Proposed paid pilot](docs/paid-pilot-proposal.md)
- [Builder application draft](docs/builder-application-draft.md)
- [QMS terms and commercial boundaries](docs/terms-and-commercial-boundaries.md)
- [Validation report](VALIDATION.md)

## Official references

- [QMS Network and RPC](https://docs.qms.finance/for-developers/network-and-rpc/)
- [QMS EVM Compatibility](https://docs.qms.finance/for-developers/evm-compatibility/)
- [QMS Run a Node](https://docs.qms.finance/for-developers/run-a-node/)
- [QMS Testnet 2 and roadmap](https://qms.finance/news/testnet-2-post-quantum-security-and-the-road-to-mainnet)

## License

MIT. See [LICENSE](LICENSE).
