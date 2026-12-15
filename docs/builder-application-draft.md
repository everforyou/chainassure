# QMS Builder Program — application draft

**Status:** Draft only. Not submitted. Confirm the actual Cohort 2 form fields and the user's contact details before submission.

## Project

**Name:** ChainAssure

**Category:** Developer tooling / EVM integration assurance

**One-line description:** An independent, read-only integration-assurance toolkit that helps QMS ecosystem builders detect chain identity, finality, fee-estimation and QMS-specific EVM compatibility issues before launch.

## Founder

**Name:** Akira Nakao

**Role:** Founder & Lead Software Architect

**Public track record:**
- GitHub: https://github.com/everforyou
- LinkedIn: https://www.linkedin.com/in/akira-n-a27a7a406

**Preferred application email:** [CONFIRM WITH USER]

**Discord / X / Telegram handles:** [ONLY COMPLETE IF THE APPLICATION FORM REQUIRES THEM; CONFIRM WITH USER]

**Founder identity visibility:** Publicly identifiable through the linked GitHub and LinkedIn profiles; confirm the form selection.

## Relevant experience

Senior software engineer and architect with 10+ years building distributed backends, developer platforms, fintech and Web3 systems. Experienced in TypeScript, Python, Go, EVM integrations, Solidity, Foundry, security testing, cloud infrastructure and production observability.

## What we are building

ChainAssure is a QMS Testnet compatibility profile and read-only TypeScript SDK, CLI and dashboard. It checks chain identity, compares `safe` and `finalized` block tags, inspects EIP-1559 fee methods, and surfaces documented QMS EVM constraints such as unsupported type-3 blob transactions, probabilistic block timing and zero `PREVRANDAO` on the current release.

A local-node verification workflow is now implemented for QMS's official Reth + Casimir bundle. It checks local chain identity, genesis, Casimir sync status and common finalized-block hash parity against a reference RPC. Actual full node synchronization remains pending the local hardware/storage preflight. Post-quantum smart-account integration remains deferred until QMS publishes a stable specification.

## Why QMS

QMS is an EVM-compatible Layer 1 with explicit post-quantum finality and a roadmap for post-quantum smart accounts. ChainAssure packages QMS-specific integration behavior into repeatable checks and reusable tests for wallets, payment applications and DeFi builders. It aims to reduce repeated integration questions and help independent teams validate behavior before mainnet.

## Current shipping evidence

- Public TypeScript prototype with JSON-RPC client, CLI, dashboard and deterministic tests.
- QMS chain identity, finality-tag and fee-method checks implemented.
- Pinned genesis verification tied to official QMS node-bundle metadata.
- Live public QMS Testnet 2 verification completed on 15 December 2026: chain ID 19480, exact genesis hash, latest/safe/finalized block observations and EIP-1559 fee methods verified.
- Current CI: 20 automated tests passed, 0 failed.
- Independent local-node preflight and verification tooling implemented; full node sync not yet run.
- Four tests confirm public-RPC automation is blocked unless the written-permission acknowledgement is set.
- No external users or independent integrations are claimed yet.

**Source repository:** https://github.com/everforyou/chainassure  
**Live evidence:** https://github.com/everforyou/chainassure/blob/verify/live-qms-rpc/docs/live-test-evidence.md  
**Implementation review:** https://github.com/everforyou/chainassure/pull/1  
**Demo:** Local simulated demo only; no hosted demo is published.

## 90-day plan

**Days 1–30:** Complete independent QMS node verification, finalize the diagnostic CLI and TypeScript SDK, and publish a reproducible QMS compatibility/regression suite.

**Days 31–60:** Add Foundry/Hardhat integration examples, reusable test fixtures, and a versioned compatibility matrix. Align with QMS engineers on the official smart-account interface and avoid implementing against an unstable specification.

**Days 61–90:** Deliver a spec-aligned smart-account adapter prototype if the specification is stable; otherwise expand builder integrations and reliability tests. Seek two independent ecosystem pilot users through QMS introductions and report actual usage only after it occurs.

## Users and traction

**Current:** No external users yet. The prototype is at an early validation stage.

**Target validation:** Two independent QMS ecosystem builder pilots, subject to introductions and permission, with documented integration feedback and reproducible test results.

## Support requested

1. Direct technical access to confirm current RPC/finality behavior and planned account interfaces.
2. Introductions to two ecosystem builders willing to evaluate the toolkit.
3. Consideration of a separately negotiated paid engineering pilot or milestone-based support.
4. Written clarification of commercial permission, IP/confidentiality terms and permitted QMS references before public commercial promotion.

## Important honesty constraints

Do not claim QMS endorsement, external users, independent node sync completion, mainnet readiness, an official QMS SDK, or a completed post-quantum smart-account implementation. The current prototype is independent and read-only.
