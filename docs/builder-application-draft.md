# QMS Builder Program — application draft

**Status:** Draft only. Not submitted. Confirm all personal/contact fields and current cohort requirements before submission.

## Project

**Name:** ChainAssure

**Category:** Developer tooling / EVM integration assurance

**One-line description:** An independent, read-only integration assurance toolkit that helps QMS ecosystem builders detect chain identity, finality, fee-estimation and QMS-specific EVM compatibility issues before launch.

## Founder

**Name:** Akira Nakao

**Role:** Founder & Lead Software Architect

**Public track record:**
- GitHub: https://github.com/everforyou
- LinkedIn: https://www.linkedin.com/in/akira-n-a27a7a406

**Email:** [CONFIRM APPLICATION EMAIL]

**Discord handle:** [REQUIRED — USER INPUT]

**X handle:** [REQUIRED — USER INPUT]

**Founder identity visibility:** Publicly identifiable through the linked GitHub and LinkedIn profiles; confirm the form selection.

## Relevant experience (under 400 characters)

Senior software engineer and architect with 10+ years building distributed backends, developer platforms, fintech and Web3 systems. Experienced in TypeScript, Python, Go, EVM integrations, Solidity, Foundry, security testing, cloud infrastructure and production observability.

## What we are building

ChainAssure starts with a QMS Testnet compatibility profile and a read-only TypeScript SDK, CLI and dashboard. It checks chain identity, compares `safe` and `finalized` block tags, inspects EIP-1559 fee methods, and surfaces documented QMS EVM constraints such as unsupported type-3 blob transactions, probabilistic block timing and zero `PREVRANDAO` on the current release.

The next phase will add a reusable integration test harness and, only after QMS publishes a stable ERC-4337 account/signature specification, a modular smart-account integration adapter.

## Why QMS

QMS is an EVM-compatible Layer 1 with explicit post-quantum finality and a near-term roadmap for post-quantum smart accounts. The value of ChainAssure is not to replace standard Ethereum tooling; it is to package QMS-specific integration behavior into repeatable checks and reusable tests for wallets, payment applications and DeFi builders. This can reduce repeated integration questions and help independent teams validate behavior before mainnet.

## Current shipping evidence

- Working local prototype with TypeScript JSON-RPC client, CLI, dashboard and automated tests.
- QMS chain identity, finality tags and fee-method checks implemented against a local JSON-RPC fixture.
- Documented QMS compatibility profile based on official developer documentation.
- Nine automated tests pass in the local environment.
- Live public QMS RPC verification has not yet been completed because the development environment could not resolve the public RPC hostname.
- No external users or independent integrations are claimed yet.

**Source repository:** https://github.com/everforyou/chainassure  
**Demo:** Local simulated demo only; no hosted demo is published.

## 90-day plan

**Days 1–30:** Complete the QMS-specific diagnostic CLI, TypeScript SDK, local dashboard, finality monitor and compatibility regression suite; verify against live QMS Testnet 2 when network access and permitted use are available.

**Days 31–60:** Add Foundry/Hardhat integration examples, reusable test fixtures, CI checks and a versioned compatibility matrix; align with QMS engineers on the official smart-account interface.

**Days 61–90:** Deliver a spec-aligned smart-account adapter prototype if the specification is stable, otherwise expand builder integrations and reliability tests. Seek two independent ecosystem pilot users through QMS introductions; report actual usage only after it occurs.

## Users and traction

**Current:** No external users yet. The prototype is at an early local-validation stage.

**Target validation:** Two independent QMS ecosystem builder pilots, subject to introductions and permission, with documented integration feedback and reproducible test results.

## Support requested

1. Direct technical access to confirm current RPC/finality behavior and planned account interfaces.
2. Introductions to two Cohort 1 or Cohort 2 builders willing to evaluate the toolkit.
3. Consideration of a separately negotiated, paid four-week engineering pilot or non-dilutive milestone grant.
4. Written clarification of commercial permission, IP/confidentiality terms and use of QMS marks before any public commercial promotion.

## Important honesty constraints

Do not claim QMS endorsement, external users, live-network test results, mainnet readiness, an official QMS SDK, or a completed post-quantum smart-account implementation. The current prototype is independent and read-only.
