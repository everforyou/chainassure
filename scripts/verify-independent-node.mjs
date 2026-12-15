import { QMS_TESTNET, QmsRpcClient, verifyIndependentNode } from "../dist/index.js";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const comparePublic = args.includes("--compare-public");
const json = args.includes("--json");
if (comparePublic && process.env.QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED !== "true") {
  console.error("Blocked: --compare-public sends automated requests to the QMS public RPC. Obtain written QMS permission for this request pattern, then set QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED=true.");
  process.exit(2);
}
const localRpcUrl = flag("--local-rpc", process.env.QMS_LOCAL_RPC_URL ?? "http://127.0.0.1:8545");
const casimirApiUrl = flag("--casimir-api", process.env.QMS_CASIMIR_API_URL ?? "http://127.0.0.1:5052");
const referenceRpcUrl = flag("--reference-rpc", process.env.QMS_REFERENCE_RPC_URL ?? QMS_TESTNET.rpcUrl);
const timeoutMs = Number(flag("--timeout", "8000"));
const maxLatestHeightDifference = Number(flag("--max-lag", "5"));

try {
  const localClient = new QmsRpcClient({ rpcUrl: localRpcUrl, timeoutMs });
  const referenceClient = comparePublic ? new QmsRpcClient({ rpcUrl: referenceRpcUrl, timeoutMs }) : undefined;
  const report = await verifyIndependentNode({
    localClient,
    casimirApiUrl,
    ...(referenceClient ? { referenceClient } : {}),
    timeoutMs,
    maxLatestHeightDifference
  });
  if (json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log("\nChainAssure · Independent QMS Node Verification");
    console.log("Mode: " + report.mode);
    console.log("Local RPC: " + report.network.localRpcUrl);
    console.log("Casimir API: " + report.network.casimirApiUrl);
    if (report.network.referenceRpcUrl) console.log("Reference RPC: " + report.network.referenceRpcUrl);
    console.log("Checked: " + report.checkedAt);
    console.log("Overall: " + report.overall.toUpperCase() + "\n");
    for (const check of report.checks) {
      console.log("[" + check.status.toUpperCase() + "] " + check.title + ": " + check.summary);
      if (check.detail) console.log("       " + check.detail);
    }
    console.log("\nLocal latest: " + String(report.local.latest?.number ?? "unavailable"));
    console.log("Local finalized: " + String(report.local.finalized?.number ?? "unavailable"));
    console.log("Casimir syncing: " + String(report.local.syncing));
    if (report.commonFinalizedHeight !== null) console.log("Common finalized height compared: " + report.commonFinalizedHeight);
  }
  if (report.overall === "fail") process.exitCode = 2;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 2;
}
