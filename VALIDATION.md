# Validation report

Date: 2026-12-15

## Baseline and live public-RPC verification

- Main branch HEAD before this work: `29293d24e9602bc8eb182bf15823fe527de8653b`.
- Previous implementation branch contains live public QMS RPC evidence from 2026-12-15 15:59 UTC.
- Live smoke run: [GitHub Actions run #1 — success](https://github.com/everforyou/chainassure/actions/runs/49583125799).
- CI run #11: [success](https://github.com/everforyou/chainassure/actions/runs/49583982979).
- Pull-request CI run #12: [success](https://github.com/everforyou/chainassure/actions/runs/49584140731).
- Previous automated suite: 11 passed, 0 failed.
- Live public-RPC observation: chain ID `0x4c18`, exact pinned genesis hash, latest 133150, safe/finalized 133148, 2-block finality gap, EIP-1559 methods responsive and observed gas-price formula matched.

## Official QMS node bundle review

- Current QMS node-bundle main commit reviewed: `d50a8e66c938e6df03655bae56a0f7d64d5f15c6`.
- Latest published release reviewed: `bundle-2`, target commit `230fc0a3397a65a0c13226cbb9fd162d36f816fc`.
- Reth image: `ghcr.io/qmsfinance/qms-testnet/reth:868b200a11`.
- Casimir image: `ghcr.io/qmsfinance/qms-testnet/casimir-node:bb36afd9e7`.
- Official genesis hash: `0xd6cc3645464c52b28689279443579352b41211474f0ed14b1fb9115b341cc8dc`.
- QMS's node guide requires 200 GB SSD, 2 CPU cores and 4 GB RAM minimum; recommends 4 cores and 8 GB RAM.
- QMS node sync starts from genesis; no checkpoint or snapshot sync is available.

## Independent-node implementation

- Added `verifyIndependentNode` to validate local Reth chain ID/genesis, Casimir `is_syncing=false`, local finality ordering and documented safe/finalized behavior.
- Added optional explicit cross-provider mode. It compares the same common finalized block height on the local node and public reference RPC rather than assuming both providers return the same moving latest height.
- Added a local preflight script to inspect CPU, RAM, host free space, SSD media where discoverable, Docker daemon/Compose and pinned official node-bundle metadata.
- Added an explicit macOS Docker Desktop storage warning because named node volumes live inside the Docker VM disk image; host free space alone is not sufficient.
- Preflight does not pull images or start containers.
- Local node verification defaults to localhost only.
- Public RPC smoke and cross-provider comparison now require the explicit acknowledgement variable `QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true`; the manual workflow is skipped unless the matching repository variable is set. Do not set it before written QMS permission.
- Automated unit/integration tests were added for local sync, genesis mismatch, syncing state and finalized-hash parity. Execution result is pending CI for this commit.

## Execution-environment limitations

- The ChainAssure execution sandbox has 30 GB available disk and no Docker or Podman executable/daemon.
- It cannot host the QMS node, which requires a 200 GB SSD.
- The user's Intel iMac is x86-64 with 32 GB RAM and has previously run Docker locally, but current free SSD capacity, SSD media type and Docker Desktop VM disk-image capacity are not established.
- No cloud instance, paid storage, paid CI minutes, Docker image pulls or node synchronization were started in this increment.
- A full independent-node verification result must not be claimed until the user's local preflight passes, the official bundle is synchronized, Casimir reports `is_syncing=false`, and the required local evidence is recorded. Public cross-provider parity additionally requires written QMS permission for automated RPC requests.

## Commercial permission and Builder Program

- QMS Terms of Use dated 19 October 2026, section 2, restrict automated/scripted access except where expressly permitted.
- Section 6 restricts advertising/selling QMS-specific services without written consent.
- Section 7 reserves QMS marks and says feedback is non-confidential and rights in feedback are assigned to QMS.
- The official Builder Program page includes tooling and infrastructure and describes direct technical support, introductions and visibility; it does not promise a paid contract or grant.
- Added a permission-first outreach draft and refreshed the Builder Program application draft with current evidence and explicit no-user/no-independent-node-sync disclosures.
- No QMS application, outreach, feedback submission or commercial proposal has been sent.

## Safety

- No wallet connection, private keys, signing, transaction submission, deployment, token transfer, mining or faucet interaction.
- No additional public RPC requests were made during this increment.
- The paid-pilot proposal remains a draft and is to be shared only after written permission and a designated commercial contact.
