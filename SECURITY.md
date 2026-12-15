# Security policy

ChainAssure is an independent, read-only developer tooling prototype.

## Scope

The current release only makes JSON-RPC read requests. It does not connect wallets, handle private keys, sign messages, submit transactions, or deploy contracts.

## Reporting

Do not include seed phrases, private keys, API secrets, or personal data in issue reports. Until a private disclosure channel is configured, report reproducible non-sensitive issues through the repository's private security contact process before public disclosure.

## Deployment warning

The dashboard binds to `127.0.0.1` by default. Do not expose it to the public internet without authentication, TLS, request limits, and a security review. The public QMS Testnet RPC is shared and rate-limited and is not intended for production traffic.
