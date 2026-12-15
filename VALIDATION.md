# Validation report

Date: 2026-12-15

## Baseline repository validation

- Main branch HEAD before this increment: `29293d24e9602bc8eb182bf15823fe527de8653b`.
- GitHub Actions CI run #8 for that exact commit: success.
- Workflow job: `test`; checkout, Node.js 22 setup, `npm install`, and `npm test` all completed successfully.
- The earlier run #1 failed during initial repository setup; runs #2–#8 succeeded. Do not represent the entire history as uniformly green.

## QMS source-of-truth review

- Official QMS developer docs identify chain ID 19480 and RPC `https://rpc.testnet.qms.finance`.
- Official QMS node-bundle repository `qmsfinance/qms-testnet` main commit reviewed: `d50a8e66c938e6df03655bae56a0f7d64d5f15c6`.
- That commit pins block 0 to `0xd6cc3645464c52b28689279443579352b41211474f0ed14b1fb9115b341cc8dc`.
- The current node bundle metadata identifies Reth `868b200a11` and Casimir `bb36afd9e7`.
- Official status page reported RPC, explorer, block production, faucet, and block finalization operational when checked on 2026-12-15.

## Live QMS RPC verification

- Live smoke workflow: [run #1 — success](https://github.com/everforyou/chainassure/actions/runs/49583125799).
- Commit tested: `18b8439f4831c5b0ea9283010ae7d7ef3809d25c`.
- Runner: GitHub-hosted Ubuntu 26.04.1, Node.js 22.23.5.
- Requests: 10 sequential read-only JSON-RPC calls, about 1.60 seconds total request latency.
- Chain ID: `0x4c18`; network ID: `19480`.
- Genesis hash: exact match to the official QMS node-bundle metadata.
- Latest block: 133150; safe and finalized: 133148; finality gap: 2.
- Fee methods: `eth_gasPrice`, `eth_maxPriorityFeePerGas`, and `eth_feeHistory` all responded. The observed gas-price value matched the QMS documented fee formula exactly.
- Live result: all substantive network, genesis, finality, and fee checks passed. The `web3_clientVersion` response was returned but is informational only because dRPC documents this method as proxy-processed.
- Full evidence: [docs/live-test-evidence.md](docs/live-test-evidence.md).

## Automated tests and CI

- GitHub Actions CI run #10 for commit `18b8439f4831c5b0ea9283010ae7d7ef3809d25c`: [success](https://github.com/everforyou/chainassure/actions/runs/49583125523).
- TypeScript compilation: passed.
- Automated tests: 11 passed, 0 failed.
- Added tests cover matching and mismatching genesis hashes in both diagnostic-level and end-to-end local JSON-RPC scenarios.

## Local environment limitation

- A direct local `curl` to the public RPC failed before connecting: DNS resolution returned `Could not resolve host: rpc.testnet.qms.finance`.
- This is a limitation of the current execution environment, not evidence that QMS is down.
- The GitHub-hosted live smoke runner subsequently resolved the endpoint and completed the live JSON-RPC checks successfully.

## dRPC client-version caveat

- The observed `web3_clientVersion` response was `Geth/v10.0.0/drpc`.
- dRPC documentation states that `web3_clientVersion` is processed at the proxy layer. It therefore does not identify the upstream QMS execution-client binary.
- QMS's official node bundle separately publishes Reth and Casimir image tags. The public RPC test does not independently verify the exact upstream client build.

## Safety and commercial boundaries

- No private keys, wallet connections, signing, transaction submission, deployment, token transfers, or faucet interaction were used.
- The live smoke test was a bounded one-time read-only check. It is not scheduled.
- QMS Terms of Use restrict bots/scripts and automated access except as expressly permitted. QMS developer docs expressly describe JSON-RPC access and show a curl chain-ID check; the one-shot test is limited to this documented developer use. Do not turn it into continuous monitoring without written confirmation.
- QMS Terms also prohibit advertising/selling QMS-specific services without written consent and reserve QMS marks. The paid-pilot proposal remains a draft and has not been sent.
