# QMS Testnet compatibility profile

This profile is based on QMS's official developer documentation and node-bundle metadata reviewed on 2026-12-15. Re-check before every release because testnet behavior can change.

| Topic | Documented behavior | ChainAssure treatment |
|---|---|---|
| Chain | QMS Testnet, chain ID 19480 (`0x4c18`) | Hard identity check |
| Genesis | `0xd6cc3645464c52b28689279443579352b41211474f0ed14b1fb9115b341cc8dc` | Compare block 0 with the pinned official node-bundle metadata |
| Genesis source | `qmsfinance/qms-testnet`, commit `d50a8e66c938e6df03655bae56a0f7d64d5f15c6` | Pin source commit; refresh after official testnet resets |
| Current node bundle | Reth `868b200a11`; Casimir `bb36afd9e7` | Informational release provenance |
| RPC | `https://rpc.testnet.qms.finance` | Default read-only endpoint |
| Public endpoint | dRPC-operated, free, shared and rate-limited; testing/development only | Warning in docs; not recommended for production |
| Client-version method | dRPC processes `web3_clientVersion` at its proxy layer | Do not infer the upstream QMS execution-client build from this response |
| RPC namespaces | `eth`, `net`, `web3`; `debug` and `trace` unavailable on public endpoint | No debug/trace calls |
| Transaction types | 0, 1, 2, 4 supported; type 3 blob rejected with `-32003` | Static compatibility warning; no test transaction submitted |
| Finality | `safe` and `finalized` return the same latest finalized block | Compare block number and hash |
| Fees | EIP-1559; QMS docs explain `eth_gasPrice` as priority fee + 2× latest base fee | Display fee data and suggested max fee |
| Gas estimate | Can be close to minimum gas against current state; QMS suggests an example 20% margin | Pure configurable `applyGasBuffer` helper |
| Block time | Probabilistic, 10-second target | Do not infer fixed slots |
| Randomness | `PREVRANDAO` returns zero on current release | Static warning |
| EVM hard fork | Osaka from genesis; Prague and earlier forks active | Documentation warning |

## Official sources

- Network and RPC: https://docs.qms.finance/for-developers/network-and-rpc/
- EVM Compatibility: https://docs.qms.finance/for-developers/evm-compatibility/
- Run a Node: https://docs.qms.finance/for-developers/run-a-node/
- Deploy a smart contract: https://docs.qms.finance/for-developers/deploy-a-smart-contract/
- Official node bundle and metadata: https://github.com/qmsfinance/qms-testnet
- Pinned genesis metadata: https://github.com/qmsfinance/qms-testnet/blob/d50a8e66c938e6df03655bae56a0f7d64d5f15c6/metadata/el_genesis_block_hash.txt
- dRPC proxy-processed methods: https://drpc.org/docs/gettingstarted/verification
- dRPC request routing: https://drpc.org/docs/howitworks/overview
- Testnet 2 and roadmap: https://qms.finance/news/testnet-2-post-quantum-security-and-the-road-to-mainnet

## Explicit limitations

ChainAssure does not independently verify the implementation of QMS consensus or cryptographic signatures. It queries the public JSON-RPC endpoint and checks observable execution-layer behavior only. It does not claim to audit the QMS protocol or validate ML-DSA/Ed25519 finality proofs. The genesis pin can become stale if QMS resets Testnet; update it only after checking the official node-bundle repository.
