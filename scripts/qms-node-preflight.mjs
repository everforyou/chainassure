import { existsSync, readFileSync, statfsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import os from "node:os";

const args = process.argv.slice(2);
const value = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const json = args.includes("--json");
const nodeDir = resolve(value("--node-dir", process.env.QMS_NODE_DIR ?? "../qms-testnet"));
const expected = {
  release: "bundle-2",
  commit: "230fc0a3397a65a0c13226cbb9fd162d36f816fc",
  genesis: "0xd6cc3645464c52b28689279443579352b41211474f0ed14b1fb9115b341cc8dc",
  images: [
    "ghcr.io/qmsfinance/qms-testnet/reth:868b200a11",
    "ghcr.io/qmsfinance/qms-testnet/casimir-node:bb36afd9e7"
  ]
};
const checks = [];
const add = (id, title, status, summary, detail) => checks.push({ id, title, status, summary, ...(detail ? { detail } : {}) });
const run = (command, commandArgs) => {
  const result = spawnSync(command, commandArgs, { encoding: "utf8", timeout: 8_000 });
  return {
    ok: result.status === 0,
    stdout: (result.stdout ?? "").trim(),
    stderr: (result.stderr ?? "").trim(),
    error: result.error?.message
  };
};
const humanBytes = (bytes) => {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let amount = bytes;
  let unit = 0;
  while (amount >= 1000 && unit < units.length - 1) { amount /= 1000; unit++; }
  return amount.toFixed(1) + " " + units[unit];
};
const findExisting = (path) => {
  let current = path;
  while (!existsSync(current)) {
    const parent = dirname(current);
    if (parent === current) return "/";
    current = parent;
  }
  return current;
};
const availableBytes = (path) => {
  const disk = statfsSync(path);
  return Number(disk.bavail) * Number(disk.bsize);
};
const checkSsd = (path, id, title) => {
  if (process.platform === "darwin") {
    const df = run("df", ["-P", path]);
    const mount = df.ok ? df.stdout.split("\n").at(-1)?.trim().split(/\s+/).at(-1) : undefined;
    const info = mount ? run("diskutil", ["info", mount]) : { ok: false, stdout: "", stderr: "" };
    const match = info.stdout.match(/Solid State:\s*(Yes|No)/i);
    if (match?.[1]?.toLowerCase() === "yes") add(id, title, "pass", "macOS reports the inspected host volume as solid-state storage.");
    else if (match?.[1]?.toLowerCase() === "no") add(id, title, "fail", "macOS reports the inspected host volume is not solid-state storage.");
    else add(id, title, "warn", "Could not independently establish SSD media for the inspected host volume.");
  } else if (process.platform === "linux") {
    const source = run("findmnt", ["-no", "SOURCE", "-T", path]);
    const rota = source.ok ? run("lsblk", ["-ndo", "ROTA", source.stdout]) : { ok: false, stdout: "", stderr: "" };
    if (rota.ok && rota.stdout === "0") add(id, title, "pass", "Linux reports the inspected block device as non-rotational.");
    else if (rota.ok && rota.stdout === "1") add(id, title, "fail", "Linux reports the inspected block device as rotational storage.");
    else add(id, title, "warn", "Could not independently establish SSD media for the inspected mount.");
  } else {
    add(id, title, "warn", "Automatic SSD detection is unavailable on this platform.");
  }
};

const nodeVersion = Number(process.versions.node.split(".")[0]);
add("node-version", "Node.js runtime", nodeVersion >= 20 ? "pass" : "fail", "Node.js " + process.versions.node + (nodeVersion >= 20 ? " meets the project requirement." : " is below the required major version 20."));

const supportedPlatform = process.arch === "x64" && (process.platform === "darwin" || process.platform === "linux");
const appleSilicon = process.platform === "darwin" && process.arch === "arm64";
add(
  "platform",
  "Container platform",
  supportedPlatform || appleSilicon ? (appleSilicon ? "warn" : "pass") : "fail",
  supportedPlatform ? process.platform + "/" + process.arch + " is compatible with the published linux/amd64 node images." : appleSilicon ? "Apple Silicon requires Docker Desktop Rosetta support for the QMS linux/amd64 images." : "The QMS node images are linux/amd64; this platform is not documented as supported."
);

const cpuCount = os.cpus().length;
add("cpu", "CPU capacity", cpuCount >= 4 ? "pass" : cpuCount >= 2 ? "warn" : "fail", cpuCount + " logical CPU(s) detected; QMS recommends 4 and requires at least 2.");

const memoryBytes = os.totalmem();
add("memory", "Memory capacity", memoryBytes >= 8_000_000_000 ? "pass" : memoryBytes >= 4_000_000_000 ? "warn" : "fail", humanBytes(memoryBytes) + " detected; QMS recommends 8 GB and requires at least 4 GB.");

const hostStoragePath = findExisting(nodeDir);
try {
  const free = availableBytes(hostStoragePath);
  add(
    "host-volume-free",
    "Host volume free space",
    free >= 200_000_000_000 ? "pass" : "fail",
    humanBytes(free) + " available on the host volume containing " + hostStoragePath + ". QMS requires 200 GB SSD for node data.",
    free < 200_000_000_000 ? "Do not start synchronization until the actual Docker node-data volume has at least 200 GB available on SSD media." : undefined
  );
} catch (error) {
  add("host-volume-free", "Host volume free space", "fail", "Could not determine free space for " + hostStoragePath + ".", error instanceof Error ? error.message : String(error));
}
checkSsd(hostStoragePath, "host-volume-ssd", "Host volume media");

const docker = run("docker", ["version", "--format", "{{.Server.Version}}"]);
add("docker-daemon", "Docker Engine", docker.ok && docker.stdout ? "pass" : "fail", docker.ok && docker.stdout ? "Docker Engine " + docker.stdout + " is responding." : "Docker Engine is unavailable or its daemon is not running.", docker.error ?? docker.stderr);
const compose = run("docker", ["compose", "version"]);
add("docker-compose", "Docker Compose", compose.ok ? "pass" : "fail", compose.ok ? compose.stdout : "Docker Compose v2 is unavailable.", compose.error ?? compose.stderr);
const dockerArch = run("docker", ["info", "--format", "{{.Architecture}}"]);
if (dockerArch.ok) {
  const archOk = /^(x86_64|amd64)$/i.test(dockerArch.stdout);
  add("docker-architecture", "Docker image architecture", archOk ? "pass" : appleSilicon ? "warn" : "fail", "Docker reports " + dockerArch.stdout + "; QMS images are linux/amd64.", archOk ? undefined : "Apple Silicon requires amd64 emulation through Docker Desktop Rosetta.");
} else {
  add("docker-architecture", "Docker image architecture", "warn", "Could not read the Docker daemon architecture.", dockerArch.error ?? dockerArch.stderr);
}

const dockerRoot = run("docker", ["info", "--format", "{{.DockerRootDir}}"]);
if (process.platform === "linux" && dockerRoot.ok && existsSync(dockerRoot.stdout)) {
  try {
    const dockerFree = availableBytes(dockerRoot.stdout);
    add(
      "docker-storage-free",
      "Docker data-root free space",
      dockerFree >= 200_000_000_000 ? "pass" : "fail",
      humanBytes(dockerFree) + " available where Docker stores named volumes.",
      dockerFree < 200_000_000_000 ? "The Docker data-root volume does not meet QMS's 200 GB requirement." : undefined
    );
    checkSsd(dockerRoot.stdout, "docker-storage-ssd", "Docker data-root media");
  } catch (error) {
    add("docker-storage-free", "Docker data-root free space", "warn", "Could not inspect Docker data-root free space.", error instanceof Error ? error.message : String(error));
  }
} else if (process.platform === "darwin") {
  add(
    "docker-storage-capacity",
    "Docker Desktop VM storage capacity",
    "warn",
    "Docker Desktop stores named volumes inside its Linux VM disk image; host free space alone does not prove the VM has sufficient capacity.",
    "Before starting the node, open Docker Desktop → Settings → Resources → Advanced. Verify the disk image location is on an SSD with at least 200 GB free and the disk image size limit is at least 200 GB. If the image is stored on another volume, verify that volume too."
  );
} else {
  add("docker-storage-capacity", "Docker data storage", "warn", "Could not establish the filesystem and capacity backing Docker's named volumes; verify the Docker data-root manually before starting.");
}

if (!existsSync(nodeDir)) {
  add("node-bundle", "Official QMS node bundle", "info", "Bundle directory not found yet: " + nodeDir + ". Clone the pinned bundle-2 release, then rerun preflight.");
} else {
  const head = run("git", ["-C", nodeDir, "rev-parse", "HEAD"]);
  const tag = run("git", ["-C", nodeDir, "describe", "--tags", "--exact-match"]);
  const composePath = resolve(nodeDir, "compose.yaml");
  const genesisPath = resolve(nodeDir, "metadata/el_genesis_block_hash.txt");
  if (!head.ok || !tag.ok) {
    add("node-bundle", "Official QMS node bundle", "fail", "The selected directory is not a verifiable Git checkout of the QMS node bundle.");
  } else {
    const pinMatches = head.stdout === expected.commit && tag.stdout === expected.release;
    add("node-bundle", "Official QMS node bundle", pinMatches ? "pass" : "fail", pinMatches ? "Checkout is pinned to official release " + expected.release + "." : "Expected " + expected.release + " at " + expected.commit + "; found " + tag.stdout + " at " + head.stdout + ".");
  }
  if (existsSync(composePath)) {
    const composeText = readFileSync(composePath, "utf8");
    const missingImages = expected.images.filter((image) => !composeText.includes(image));
    add("node-images", "Pinned QMS client images", missingImages.length === 0 ? "pass" : "fail", missingImages.length === 0 ? "compose.yaml pins the expected Reth and Casimir image tags." : "compose.yaml does not contain all expected QMS image tags.", missingImages.join(", "));
  } else {
    add("node-images", "Pinned QMS client images", "fail", "compose.yaml is missing from the selected QMS node bundle.");
  }
  if (existsSync(genesisPath)) {
    const genesis = readFileSync(genesisPath, "utf8").trim().toLowerCase();
    add("node-genesis", "Bundle genesis metadata", genesis === expected.genesis ? "pass" : "fail", genesis === expected.genesis ? "Bundle block-0 hash matches the pinned QMS Testnet 2 genesis." : "Bundle block-0 hash differs from the ChainAssure pin.", "Expected " + expected.genesis + "; received " + genesis);
  } else {
    add("node-genesis", "Bundle genesis metadata", "fail", "metadata/el_genesis_block_hash.txt is missing.");
  }
}

const overall = checks.some((item) => item.status === "fail") ? "fail" : checks.some((item) => item.status === "warn") ? "warn" : "pass";
const report = {
  product: "ChainAssure",
  mode: "local-preflight-only",
  checkedAt: new Date().toISOString(),
  machine: { platform: process.platform, architecture: process.arch, cpuCount, memoryBytes },
  nodeBundleDirectory: nodeDir,
  checks,
  overall,
  safety: "Preflight only: no image pulls, containers, node synchronization, RPC calls, transactions, or external services are started."
};
if (json) console.log(JSON.stringify(report, null, 2));
else {
  console.log("\nChainAssure · QMS Independent Node Preflight");
  console.log("Node bundle: " + nodeDir);
  console.log("Overall: " + overall.toUpperCase() + "\n");
  for (const check of checks) {
    console.log("[" + check.status.toUpperCase() + "] " + check.title + ": " + check.summary);
    if (check.detail) console.log("       " + check.detail);
  }
  console.log("\nNo Docker images were pulled and no containers were started.");
}
if (overall === "fail") process.exitCode = 1;
