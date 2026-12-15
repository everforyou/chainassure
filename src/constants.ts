export const QMS_TESTNET = Object.freeze({
  name: "QMS Testnet",
  chainId: 19480,
  chainIdHex: "0x4c18",
  rpcUrl: "https://rpc.testnet.qms.finance",
  wsUrl: "wss://rpc.testnet.qms.finance",
  explorerUrl: "https://testnet.qmsscan.io",
  faucetUrl: "https://faucet.testnet.qms.finance",
  statusUrl: "https://status.testnet.qms.finance",
  targetBlockTimeSeconds: 10,
  expectedSafeFinalizedAlias: true,
  genesisBlockHash: "0xd6cc3645464c52b28689279443579352b41211474f0ed14b1fb9115b341cc8dc",
  genesisMetadataCommit: "d50a8e66c938e6df03655bae56a0f7d64d5f15c6",
  genesisMetadataUrl: "https://github.com/qmsfinance/qms-testnet/blob/d50a8e66c938e6df03655bae56a0f7d64d5f15c6/metadata/el_genesis_block_hash.txt",
  nodeRelease: Object.freeze({ reth: "868b200a11", casimir: "bb36afd9e7" })
});

export const QMS_COMPATIBILITY = Object.freeze([
  { area: "Transaction types", behavior: "Legacy (0), access-list (1), EIP-1559 (2), and EIP-7702 (4) supported; blob (3) rejected.", impact: "Do not submit type-3 blob transactions.", severity: "warning" },
  { area: "Finality tags", behavior: "safe and finalized both resolve to the latest finalized block.", impact: "Treat both tags as aliases on the current QMS release; do not assume Ethereum's usual safe/finalized separation.", severity: "info" },
  { area: "Gas estimation", behavior: "eth_estimateGas can return a near-minimum estimate against the current state.", impact: "Consider a configurable 20% gas-limit margin, then validate against the actual application.", severity: "warning" },
  { area: "Fee estimation", behavior: "QMS uses EIP-1559; eth_gasPrice returns suggested priority fee plus twice the latest base fee.", impact: "Set maxFeePerGas and maxPriorityFeePerGas explicitly when wallet defaults are too tight.", severity: "info" },
  { area: "Block production", behavior: "Proof-of-work-style probabilistic block timing; 10-second target, not fixed slots.", impact: "Do not treat block.number or block.timestamp as a precise clock.", severity: "warning" },
  { area: "Randomness", behavior: "PREVRANDAO / block.prevrandao returns zero on the current release.", impact: "Never use PREVRANDAO as a randomness source.", severity: "warning" },
  { area: "EVM hard fork", behavior: "Osaka execution rules from genesis; Prague and earlier forks active.", impact: "Compile for prague or osaka; Cancun-targeted contracts also run.", severity: "info" },
  { area: "Public RPC", behavior: "Public endpoint serves eth, net, web3 namespaces; debug and trace unavailable on it.", impact: "Use a self-operated node or a dedicated provider for production/debug workloads.", severity: "warning" }
]);
