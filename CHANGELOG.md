# Changelog

## 0.1.2 — Independent node verification and permission-first commercial package

- Added local Reth + Casimir synchronization verification.
- Added optional, explicit one-time common-finalized-block hash comparison against the public reference RPC.
- Added non-destructive machine, storage, Docker and official-bundle preflight checks.
- Pinned the reviewed official QMS node release bundle-2 and its image/genesis metadata.
- Added local-node verification tests for sync state, genesis identity and cross-provider finalized-hash parity.
- Added independent-node operating instructions and evidence acceptance criteria.
- Updated the Builder Program draft with actual live RPC evidence and explicit no-users/no-local-node-sync disclosures.
- Added permission-first QMS outreach draft and tightened the paid pilot's written-permission prerequisite.
- Gated future automated public-RPC smoke and cross-provider requests behind an explicit written-permission acknowledgement.

## 0.1.1 — Network identity and live verification

- Added pinned genesis-hash verification sourced from the official QMS node-bundle repository.
- Added explicit genesis identity reporting to diagnostics.
- Extended local JSON-RPC integration tests for matching and mismatching genesis hashes.
- Updated the offline fixture to exercise the genesis check without implying live network data.
- Added a bounded one-shot live RPC smoke test and a dedicated manual-dispatch workflow.
- Recorded live QMS Testnet evidence.
- Clarified that dRPC's `web3_clientVersion` response is proxy-side metadata, not proof of the upstream execution-client build.
- Documented rate-limit, automation, and QMS terms boundaries.

## 0.1.0 — Initial prototype

- Added a dependency-light TypeScript JSON-RPC client.
- Added read-only QMS chain identity, block finality, and fee diagnostics.
- Added QMS-specific EVM compatibility profile.
- Added `doctor`, `compat`, and `monitor` CLI commands.
- Added loopback-only local dashboard.
- Added deterministic RPC, fee, and diagnostics tests.
- Added architecture, compatibility, security, and proposed paid-pilot documentation.
