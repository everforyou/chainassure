#!/usr/bin/env node
import { QMS_COMPATIBILITY, QMS_TESTNET, QmsRpcClient, getDiagnostics } from "../dist/index.js";

const args = process.argv.slice(2);
const command = args[0] ?? "doctor";
const flag = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const json = args.includes("--json");
const rpcUrl = flag("--rpc", process.env.QMS_RPC_URL ?? QMS_TESTNET.rpcUrl);
const timeoutMs = Number(flag("--timeout", "8000"));

function assertPublicRpcPermission() {
  let hostname;
  try { hostname = new URL(rpcUrl).hostname; }
  catch { return; }
  if (hostname === "rpc.testnet.qms.finance" && process.env.QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED !== "true") {
    throw new Error("Blocked: this command makes automated requests to the QMS public RPC. Obtain written QMS permission for this request pattern, then set QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true. You can run against a local node with --rpc http://127.0.0.1:8545.");
  }
}

function printReport(report) {
  if (json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }
  const icon = { pass: "PASS", warn: "WARN", fail: "FAIL", info: "INFO" };
  console.log(`\nChainAssure · ${report.network.name}`);
  console.log(`RPC: ${report.network.rpcUrl}`);
  console.log(`Chain ID: ${report.network.chainId ?? "unavailable"} (expected ${report.network.expectedChainId})`);
  console.log(`Checked: ${report.network.checkedAt}`);
  console.log(`Overall: ${report.overall.toUpperCase()}\n`);
  for (const check of report.checks) {
    console.log(`[${icon[check.status]}] ${check.title}: ${check.summary}`);
    if (check.detail) console.log(`       ${check.detail}`);
  }
  const latest = report.blocks.latest?.number ?? "n/a";
  const finalized = report.blocks.finalized?.number ?? "n/a";
  console.log(`\nLatest block: ${latest} | Finalized: ${finalized} | Gap: ${report.blocks.finalityGap ?? "n/a"}`);
  console.log(`Gas price: ${report.fees.gasPrice ?? "n/a"}`);
  console.log(`Suggested max fee: ${report.fees.suggestedMaxFee ?? "n/a"}`);
}

if (command === "compat") {
  console.log(JSON.stringify({ network: QMS_TESTNET, compatibility: QMS_COMPATIBILITY }, null, 2));
} else if (command === "doctor") {
  try {
    assertPublicRpcPermission();
    const report = await getDiagnostics(new QmsRpcClient({ rpcUrl, timeoutMs }));
    printReport(report);
    if (report.overall === "fail") process.exitCode = 2;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 2;
  }
} else if (command === "monitor") {
  try {
    assertPublicRpcPermission();
    const intervalMs = Number(flag("--interval", "15000"));
    const stallMs = Number(flag("--stall-after", "60000"));
    if (!Number.isInteger(intervalMs) || intervalMs < 3000) throw new Error("--interval must be at least 3000 ms.");
    const client = new QmsRpcClient({ rpcUrl, timeoutMs });
    let previousFinalized = null;
    let lastFinalizedAdvance = Date.now();
    let previousLatest = null;
    console.log(`Monitoring ${rpcUrl}; press Ctrl+C to stop.`);
    const tick = async () => {
      try {
        const [latest, finalized] = await Promise.all([client.getBlock("latest"), client.getBlock("finalized")]);
        if (!latest || !finalized) throw new Error("Latest or finalized block unavailable.");
        const latestN = BigInt(latest.number);
        const finalizedN = BigInt(finalized.number);
        if (previousFinalized) {
          const previousN = BigInt(previousFinalized.number);
          if (finalizedN < previousN) {
            console.error(`ALERT: finalized block regressed from ${previousFinalized.number} to ${finalized.number}`);
          } else if (finalizedN === previousN && finalized.hash !== previousFinalized.hash) {
            console.error(`ALERT: finalized block hash changed at height ${finalized.number}`);
          }
        }
        if (!previousFinalized || finalizedN > BigInt(previousFinalized.number)) lastFinalizedAdvance = Date.now();
        previousFinalized = { number: finalized.number, hash: finalized.hash };
        const latestChanged = previousLatest !== latest.number;
        previousLatest = latest.number;
        const stalled = Date.now() - lastFinalizedAdvance > stallMs && latestChanged;
        console.log(`${new Date().toISOString()} latest=${latest.number} finalized=${finalized.number} gap=${latestN - finalizedN} finality=${stalled ? "STALE" : "moving/recent"}`);
      } catch (error) {
        console.error(`${new Date().toISOString()} ERROR ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    await tick();
    setInterval(tick, intervalMs);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 2;
  }
} else {
  console.error("Usage: chainassure [doctor|compat|monitor] [--rpc URL] [--json] [--timeout MS]");
  process.exitCode = 1;
}
