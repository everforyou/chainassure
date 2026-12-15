# Validation report

Date: 2026-12-15

## Completed locally

- TypeScript compilation: passed (`tsc -p tsconfig.json`).
- Automated tests: 9 passed, 0 failed.
- End-to-end diagnostics against a local JSON-RPC fixture: passed.
- Wrong-chain rejection: passed.
- `safe`/`finalized` divergence warning: passed.
- Dashboard static smoke test: `/`, `/app.js`, and `/styles.css` returned HTTP 200 from the loopback server.
- Demo-mode smoke test: `/api/meta` identified the fixture as `demo`; `/api/diagnostics` returned chain ID `0x4c18`, latest/finalized sample blocks and seven checks (six pass, one informational).
- No external runtime npm dependencies; TypeScript is a development dependency.

## Not completed

- Live QMS RPC verification: not run successfully. An attempted read-only `eth_chainId` call failed before connecting because this environment could not resolve `rpc.testnet.qms.finance` (`curl: (6) Could not resolve host`). This is an environment DNS/network limitation, not evidence that QMS is down.
- Browser-rendered screenshot/accessibility audit: not performed.
- External builder/user testing: none yet.
- Public repository publication and deployment: not performed at the time of this validation.

## Safety

- No private keys, wallet connections, signing, transaction submission, contract deployment, or real funds were used.
- The demo mode uses simulated local RPC fixtures and labels them as simulated; its block heights and fee data are not live chain data.
