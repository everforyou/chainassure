import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const env = { ...process.env, QMS_PUBLIC_RPC_AUTOMATION_CONFIRMED: "false" };
const run = (script, args = []) => spawnSync(process.execPath, [script, ...args], {
  encoding: "utf8",
  env,
  timeout: 5_000
});

test("live smoke refuses public RPC access without written-permission acknowledgement", () => {
  const result = run("scripts/live-qms-smoke.mjs");
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Blocked: this script makes automated requests to the QMS public RPC/);
});

test("cross-provider verification refuses public RPC access without written-permission acknowledgement", () => {
  const result = run("scripts/verify-independent-node.mjs", ["--compare-public"]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Blocked: --compare-public sends automated requests to the QMS public RPC/);
});

test("doctor and monitor refuse public QMS RPC access without written-permission acknowledgement", () => {
  const doctor = run("bin/chainassure.mjs", ["doctor"]);
  const monitor = run("bin/chainassure.mjs", ["monitor"]);
  assert.equal(doctor.status, 2);
  assert.equal(monitor.status, 2);
  assert.match(doctor.stderr, /Blocked: this command makes automated requests to the QMS public RPC/);
  assert.match(monitor.stderr, /Blocked: this command makes automated requests to the QMS public RPC/);
});

test("dashboard refuses public QMS RPC access without written-permission acknowledgement", () => {
  const result = run("server/index.mjs");
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Blocked: the dashboard would make automated requests to the QMS public RPC/);
});
