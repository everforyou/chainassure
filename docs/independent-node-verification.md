# Independent QMS Testnet node verification

**Status:** Verification tooling prepared; a full independent node has not yet been started or synchronized.  
**Purpose:** Verify QMS Testnet using the official Reth + Casimir node pair, then compare its finalized chain view with the public dRPC endpoint if QMS gives written permission for that automated request pattern.  
**Safety:** No wallet, signing, transaction submission, token transfer, mining, faucet, deployment, or paid infrastructure is required.

## Why an independent node matters

The public QMS RPC is operated by dRPC. A successful public RPC test proves that the gateway returned the observed values; it does not prove that ChainAssure independently followed and validated QMS consensus.

QMS publishes a non-mining node bundle. Reth executes transactions and serves local JSON-RPC; Casimir follows the chain and supplies canonical-block/finality information. QMS states that each node verifies blocks from genesis and serves its own RPC endpoint. There is no checkpoint or snapshot sync.

## Hardware gate

QMS's current node guide specifies:

| Resource | Minimum | Recommended |
|---|---:|---:|
| CPU | 2 cores | 4 cores |
| RAM | 4 GB | 8 GB |
| Disk | 200 GB SSD | 200 GB SSD |
| Platform | x86-64 or Apple Silicon Mac with Rosetta | x86-64 |
| Runtime | Docker or Podman | Docker Compose |

The current development iMac is an Intel x86-64 system with 32 GB RAM, so the documented CPU architecture and memory requirement are compatible. Free SSD capacity and media type have not been established. The node must not be started unless the actual Docker data volume has at least 200 GB available on SSD media.

The ChainAssure execution sandbox has only 30 GB available and no Docker/Podman daemon; it cannot host the full node. No cloud instance, paid storage or paid CI minutes will be used for this verification.

## Pinned official bundle

The latest reviewed QMS node release is `bundle-2`:

- Release commit: `230fc0a3397a65a0c13226cbb9fd162d36f816fc`
- Reth image: `ghcr.io/qmsfinance/qms-testnet/reth:868b200a11`
- Casimir image: `ghcr.io/qmsfinance/qms-testnet/casimir-node:bb36afd9e7`
- Genesis hash: `0xd6cc3645464c52b28689279443579352b41211474f0ed14b1fb9115b341cc8dc`

The node bundle's `compose.yaml` pins these image tags and configures the JSON-RPC and Casimir APIs to bind to loopback. The Engine API is not published to the host. Do not expose port 5052 (unauthenticated Casimir API) or port 8551 (Engine API).

## Non-destructive preflight

From the ChainAssure repository root, first inspect local resources and Docker:

```bash
node scripts/qms-node-preflight.mjs --node-dir "$HOME/qms-testnet"
```

This script checks local CPU, RAM, host free space, SSD media where the OS can identify it, Docker Engine, Docker Compose, image architecture and (if cloned) the pinned official node bundle. It does not pull images, start containers or make network calls.

**Important for macOS/Docker Desktop:** QMS's named volumes live inside Docker Desktop's Linux VM disk image, not in the cloned Git directory. The script deliberately warns that host free space alone does not prove the VM has enough storage. Open Docker Desktop → Settings → Resources → Advanced and verify:
- Disk image location is on an SSD.
- The backing volume has at least 200 GB free.
- The Docker disk image size limit is at least 200 GB.

If any storage check is uncertain, stop and inspect it manually. Do not start synchronization.

## Clone the official bundle

Only after the storage and runtime preflight passes:

```bash
git clone --branch bundle-2 --depth 1 https://github.com/qmsfinance/qms-testnet.git "$HOME/qms-testnet"
node scripts/qms-node-preflight.mjs --node-dir "$HOME/qms-testnet"
```

The second preflight must confirm the exact release commit, both image tags and genesis metadata.

## Start the non-mining node

Only after both preflight checks pass:

```bash
cd "$HOME/qms-testnet"
openssl rand -hex 32 > jwt.hex
chmod 600 jwt.hex
docker compose up -d
docker compose logs -f
```

This downloads QMS's published client images and begins a full sync from block 0. It may take substantial time and disk space. Do not run mining or submit transactions. The JWT file is private to this one node and must not be committed or shared.

QMS documents these peer ports:

- Reth: TCP/UDP 30303
- Casimir: TCP/UDP 9000
- Casimir QUIC: UDP 9001

Outbound peer connectivity is sufficient to sync behind a home router. Inbound peer forwarding is optional. The official compose file binds host RPC port 8545 and Casimir API port 5052 to 127.0.0.1.

## Verify local sync without an external RPC

From the ChainAssure repository root:

```bash
npm run node:verify
```

This makes read-only calls to the local node only. It checks:

1. Local chain ID equals 19480.
2. Local block 0 equals the pinned official QMS genesis hash.
3. Casimir reports `is_syncing=false`.
4. Local latest/finalized ordering is valid.
5. Local `safe` and `finalized` tags behave as documented.

A passing local-only report establishes that the node reports itself synchronized, but it does not yet provide a cross-provider parity check.

## Optional one-time cross-provider parity check

The optional cross-provider mode makes automated read-only calls to the QMS public RPC. QMS Terms of Use restrict automated/scripted access except where expressly permitted. Do not run this mode until QMS confirms in writing that this bounded request pattern is permitted.

After written permission is received, set the explicit acknowledgement and run once:

```bash
QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true npm run node:verify -- --compare-public
```

It compares chain ID and genesis, checks latest-height proximity, then retrieves the same common finalized block height from both endpoints and compares hashes. It does not poll continuously or submit transactions.

The comparison selects the lower of the two finalized heights to avoid racing finality advancement between calls. A height difference alone is not a consensus failure.

## Evidence required before claiming independent verification

- Preflight JSON report showing at least 200 GB free on SSD media and adequate Docker VM storage.
- Official `bundle-2` commit and exact Reth/Casimir image tags.
- `docker compose ps` showing both clients healthy/running.
- Casimir `is_syncing=false`.
- Local chain ID and genesis hash exact match.
- Local latest and finalized block heights and hashes.
- If permitted, successful common-finalized-height hash comparison with the public reference RPC.
- Timestamped logs and report, with secrets and private machine information removed.

Do not claim independent verification until the local evidence is observed. A running container or matching genesis alone is not sufficient.

## Stop and cleanup

Stop containers without deleting chain data:

```bash
cd "$HOME/qms-testnet"
docker compose down
```

Do not use `docker compose down -v` unless deliberately discarding the full local chain data after a confirmed QMS genesis reset.

## Official references

- QMS Run a Node: https://docs.qms.finance/for-developers/run-a-node/
- QMS node bundle: https://github.com/qmsfinance/qms-testnet
- QMS bundle-2 release: https://github.com/qmsfinance/qms-testnet/releases/tag/bundle-2
- QMS Testnet 2 announcement: https://qms.finance/news/welcome-to-qms-testnet-2
- QMS Terms of Use: https://docs.qms.finance/terms-of-use/
