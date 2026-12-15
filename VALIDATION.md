# Validation report

Date: 2026-12-15

## Local validation

- TypeScript compilation: passed with the environment's global TypeScript 5.8.3 compiler.
- Automated tests: 9 passed, 0 failed.
- End-to-end diagnostics against a local JSON-RPC fixture: passed.
- Wrong-chain rejection: passed.
- safe/finalized divergence warning: passed.
- Dashboard static smoke test: /, /app.js, and /styles.css returned HTTP 200 from the loopback server.
- Demo-mode smoke test: /api/meta identified the fixture as demo; /api/diagnostics returned chain ID 0x4c18, fixture block values and seven checks (six pass, one informational).

## GitHub Actions verification

- Workflow: CI, run #7.
- Commit: 97bbbd2e25cc15d17b7d5d1737ebc33b188709d5.
- Result: success.
- Both npm install and npm test completed successfully on GitHub-hosted Ubuntu with Node.js 22.
- Test output: 9 passed, 0 failed.

## Remaining validation

- Local dependency installation from npm timed out in this environment; the local test/build run used the preinstalled global TypeScript 5.8.3 compiler. GitHub Actions successfully installed the declared dependencies. A package lockfile has not been generated.
- Live QMS RPC verification: not completed. The read-only eth_chainId request failed before connecting because this environment could not resolve rpc.testnet.qms.finance (curl: (6) Could not resolve host). This is an environment DNS/network limitation, not evidence that QMS is down.
- Browser-rendered screenshot/accessibility audit: not performed.
- External builder/user testing: none yet.
- Hosted demo or production deployment: not performed.

## Publication

The source repository is public at https://github.com/everforyou/chainassure. The initial source, dashboard, tests and project documents are committed to main. Repository publication does not mean the application is deployed or endorsed by QMS.

## Safety

- No private keys, wallet connections, signing, transaction submission, contract deployment, or real funds were used.
- The demo mode uses simulated local RPC fixtures and labels them as simulated; its block heights and fee data are not live chain data.
