# ChainAssure — proposed paid engineering pilot for QMS

**Status:** Draft commercial proposal; not submitted to QMS and not an approved QMS budget. Obtain written QMS permission for any QMS-specific commercial promotion or use of QMS marks, and agree separate IP/confidentiality terms.

## Objective

Deliver a reusable, read-only QMS integration and assurance toolkit that helps independent builders detect chain identity, genesis, finality, fee-estimation, and EVM-compatibility issues before production integration.

## Four-week pilot scope

1. TypeScript JSON-RPC SDK with typed methods, timeout handling, and structured errors.
2. `chainassure doctor` CLI for chain ID, official genesis hash, latest/safe/finalized blocks, EIP-1559 fee methods, and documented compatibility checks.
3. Finality monitor that detects stale progress and reports finalized-hash changes without submitting transactions.
4. Responsive dashboard for network diagnostics.
5. Foundry/Hardhat integration examples and reproducible automated tests.
6. Documentation, handover, and a prioritized follow-on plan for the official QMS ERC-4337 account specification.

## Proposed commercial terms

- Fixed fee: USD 10,000 for the four-week scope.
- Milestone 1: USD 3,000 at signing and kickoff.
- Milestone 2: USD 4,000 after SDK/CLI beta and agreed test evidence.
- Milestone 3: USD 3,000 after acceptance and handover.
- Payment: USD bank transfer or direct USDC/USDT on a mutually agreed network, subject to written agreement and applicable law.
- Additional work requires a written change order.

These are proposed rates and terms, not a statement that QMS has offered or budgeted this amount.

## Acceptance criteria

- Chain ID mismatch is detected and reported as a failure.
- Genesis block hash matches the pinned official QMS node-bundle metadata; any mismatch is reported as a failure pending manual review.
- `safe`/`finalized` block number and hash are compared and differences are surfaced.
- Fee RPC methods are queried without signing or broadcasting transactions.
- QMS-documented type-3 blob transaction incompatibility is displayed without sending a blob transaction.
- Gas-buffer helper is deterministic and tested.
- Dashboard binds to loopback by default and exposes no wallet/private-key workflow.
- Automated tests pass and all limitations are documented.

## Exclusions

- No modification to QMS-owned clients or private repositories.
- No production RPC traffic or service-level guarantee.
- No ERC-4337 smart-account implementation before the official QMS specification is available.
- No security audit or cryptographic assurance claim.
- No token-only compensation.

## Commercial safeguards to agree in writing

IP ownership/licensing, confidentiality, acceptance window, payment dates, support period, liability limits, use of QMS trademarks, and permission to publish the work as an independent integration tool.
