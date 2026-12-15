# Changelog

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
