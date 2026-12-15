# Live QMS Testnet evidence

**Observation time:** 2026-12-15 15:59:18–15:59:19 UTC  
**Endpoint:** `https://rpc.testnet.qms.finance`  
**Method:** one bounded read-only JSON-RPC smoke test from a GitHub-hosted Ubuntu runner  
**Git commit:** `18b8439f4831c5b0ea9283010ae7d7ef3809d25c`  
**Workflow:** [Live QMS Testnet read-only smoke, run #1](https://github.com/everforyou/chainassure/actions/runs/49583125799)

## Result

The live smoke script completed successfully. All nine checks in the initial run returned pass. After reviewing dRPC's method semantics, the client-version result was reclassified as informational because it identifies the dRPC proxy, not the QMS upstream execution client. The eight substantive network, genesis, finality and fee checks passed; the gateway version was successfully retrieved but is not an upstream-client assertion.

## Observed values

| Check | Live observation |
|---|---|
| `eth_chainId` | `0x4c18` (19480) |
| `net_version` | `19480` |
| `web3_clientVersion` | `Geth/v10.0.0/drpc` (dRPC gateway metadata; not upstream-client proof) |
| Genesis block | `0x0` |
| Genesis hash | `0xd6cc3645464c52b28689279443579352b41211474f0ed14b1fb9115b341cc8dc` |
| Latest block | `133150` |
| Latest block hash | `0x2d1a8be84ed4c7cbbcf066a9f561e1eaafad4799bf4d1e75973c14e0c90887d9` |
| Latest block timestamp | `2026-12-15T15:59:10.000Z` |
| Latest base fee | `0x7` (7 wei) |
| Safe block | `133148` |
| Finalized block | `133148` |
| Safe/finalized hash | `0x8451f6ababceaef8aea071f2ca459eb644eed16e8cea687585b4ff2f6b964369` |
| Finalized block timestamp | `2026-12-15T15:58:46.000Z` |
| Finality gap | 2 blocks |
| `eth_gasPrice` | `0x5f5e10e` (100,000,014 wei) |
| `eth_maxPriorityFeePerGas` | `0x5f5e100` (100,000,000 wei) |
| `eth_feeHistory` | Returned five-block fee history with base fees and gas-used ratios |

## Verified fee relationship

QMS documents `eth_gasPrice` as suggested priority fee plus twice the latest base fee. The observed values satisfy the formula exactly:

```text
2 × 7 wei + 100,000,000 wei
= 100,000,014 wei
= 0x5f5e10e
```

The live script observed the same value from `eth_gasPrice`.

## Latency and request volume

- JSON-RPC calls: 10, sequential.
- Total measured request latency: approximately 1.60 seconds.
- Individual request latencies: 54–364 ms.
- No retries, no scheduled polling, and no repeated monitoring were performed.

## dRPC client-version interpretation

The public QMS RPC is operated by dRPC. dRPC documents that `web3_clientVersion` is processed at its proxy layer and is not available for provider quorum verification. Therefore, `Geth/v10.0.0/drpc` is treated as gateway-side metadata, not proof that QMS runs Geth.

QMS's own node-bundle repository separately publishes its Reth and Casimir container tags. The live public RPC observation does not independently establish which upstream node instance served each request.

## Test and CI evidence

- GitHub Actions CI run #10: [success](https://github.com/everforyou/chainassure/actions/runs/49583125523).
- TypeScript build: passed.
- Automated tests at the time of the live run: 11 passed, 0 failed.
- Live read-only smoke run #1: [success](https://github.com/everforyou/chainassure/actions/runs/49583125799).

## Scope, limitations and future public-RPC access

This is a point-in-time observation of the public dRPC-operated endpoint. It verifies chain ID, genesis identity, block structure, documented finality-tag behavior and fee RPC behavior at the observation time. It does not independently verify QMS consensus, finality signatures, ML-DSA/Ed25519 cryptography, the upstream execution-client binary, or agreement among multiple independent RPC providers.

The QMS Terms of Use restrict automated/scripted access except where QMS expressly permits it. This historical one-off observation is retained as evidence, but ChainAssure now gates future public-RPC smoke and cross-provider scripts behind `QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true`. Do not set that acknowledgement or run further automated public-RPC requests until QMS confirms the specific request pattern in writing. The local independent-node verification path does not call the public RPC by default.

No wallet was connected. No private key was used. No transaction, contract deployment, token transfer, or faucet request was made. The testnet's tokens have no monetary value.

## Sources

- QMS Network and RPC: https://docs.qms.finance/for-developers/network-and-rpc/
- QMS EVM Compatibility: https://docs.qms.finance/for-developers/evm-compatibility/
- QMS node bundle: https://github.com/qmsfinance/qms-testnet
- Pinned genesis metadata: https://github.com/qmsfinance/qms-testnet/blob/d50a8e66c938e6df03655bae56a0f7d64d5f15c6/metadata/el_genesis_block_hash.txt
- QMS Terms of Use: https://docs.qms.finance/terms-of-use/
- dRPC verification and proxy-processed methods: https://drpc.org/docs/gettingstarted/verification
- dRPC request routing: https://drpc.org/docs/howitworks/overview
