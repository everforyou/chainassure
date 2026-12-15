# Validation report

Date: 2026-12-15

## Completed locally

- TypeScript compilation: passed with the environment's global TypeScript 5.8.3 compiler (tsc -p tsconfig.json).
- Automated tests: 9 passed, 0 failed (node --test tests/*.test.mjs after compilation).
- End-to-end diagnostics against a local JSON-RPC fixture: passed.
- Wrong-chain rejection: passed.
- safe/finalized divergence warning: passed.
- Dashboard static smoke test: /, /app.js, and /styles.css returned HTTP 200 from the loopback server.
- Demo-mode smoke test: /api/meta identified the fixture as demo; /api/diagnostics returned chain ID 0x4c18, fixture block values and seven checks (six pass, one informational).
- No external runtime npm dependencies; TypeScript is a development dependency.

## Not completed

- Dependency installation from npm: attempted, but the package registry request timed out in this environment. The test/build run used the preinstalled global TypeScript 5.8.3 compiler. A lockfile has not been generated.
- Live QMS RPC verification: not run successfully. An attempted read-only eth_chainId call failed before connecting because this environment could not resolve rpc.testnet.qms.finance (curl: (6) Could not resolve host). This is an environment DNS/network limitation, not evidence that QMS is down.
- Browser-rendered screenshot/accessibility audit: not performed.
- External builder/user testing: none yet.
- Hosted demo or production deployment: not performed.

## Publication

The source repository is now public at https://github.com/everforyou/chainassure. The initial source, dashboard, tests and project documents were committed to main after the local validation above. Repository publication does not mean the application is deployed or endorsed by QMS.

## Safety

- No private keys, wallet connections, signing, transaction submission, contract deployment, or real funds were used.
- The demo mode uses simulated local RPC fixtures and labels them as simulated; its block heights and fee data are not live chain data.
