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

## Local environment limitation

- A direct local `curl` to the public RPC failed before connecting: DNS resolution returned `Could not resolve host: rpc.testnet.qms.finance`.
- This is a limitation of the current execution environment, not evidence that QMS is down.
- A successful public status page is not a substitute for a successful JSON-RPC response.

## This increment

- Added a pinned genesis-hash check to normal diagnostics.
- Added local integration coverage for matching and mismatching genesis identities.
- Added a read-only one-shot live smoke script and a workflow restricted to the dedicated verification branch.
- Live RPC result: pending the dedicated GitHub Actions runner; do not claim live chain verification until that run completes.
- No transaction submission, signing, deployment, wallet connection, or faucet interaction was performed.

## Safety and commercial boundaries

- The QMS public RPC is shared, rate-limited, and documented for development/testing.
- The live smoke workflow makes a bounded set of read-only JSON-RPC calls and has no schedule.
- QMS Terms of Use restrict bots/scripts and automated access except as expressly permitted. The official developer docs expressly describe JSON-RPC access and show a curl chain-ID check; the one-shot test is limited to this documented developer use. Do not turn it into continuous monitoring without written confirmation.
- QMS Terms also prohibit advertising/selling QMS-specific services without written consent and reserve QMS marks. The paid-pilot proposal remains a draft and has not been sent.
