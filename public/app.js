const $ = (id) => document.getElementById(id);
let demoMode = false;
const formatHex = (value) => {
  if (!value || !/^0x[0-9a-f]+$/i.test(value)) return "—";
  try { return BigInt(value).toString(); } catch { return "—"; }
};
const formatGwei = (value) => {
  if (!value || !/^0x[0-9a-f]+$/i.test(value)) return "—";
  try {
    const n = BigInt(value);
    const whole = n / 1_000_000_000n;
    const frac = (n % 1_000_000_000n).toString().padStart(9, "0").replace(/0+$/, "");
    return `${whole}${frac ? `.${frac}` : ""} Gwei`;
  } catch { return "—"; }
};
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function renderChecks(checks = []) {
  $("checks").innerHTML = checks.map((check) => `
    <div class="check-item">
      <span class="check-dot ${esc(check.status)}"></span>
      <div><div class="check-title">${esc(check.title)}</div>
      <div class="check-summary">${esc(check.summary)}</div>
      ${check.detail ? `<div class="check-detail">${esc(check.detail)}</div>` : ""}</div>
    </div>`).join("") || '<div class="empty-state">No checks returned.</div>';
}

async function refresh() {
  const button = $("refresh");
  button.disabled = true;
  button.textContent = "Checking QMS Testnet…";
  try {
    const response = await fetch("/api/diagnostics", { cache: "no-store" });
    const report = await response.json();
    if (!response.ok && !report.checks) throw new Error(report.error || `HTTP ${response.status}`);
    $("overall").textContent = demoMode ? "DEMO" : report.overall.toUpperCase();
    $("overall").className = `metric-value status-${report.overall}`;
    $("overall-note").textContent = demoMode ? "Simulated RPC fixture — not live QMS data" : report.overall === "pass" ? "Core checks passed" : report.overall === "warn" ? "Review compatibility warnings" : "One or more checks failed";
    $("latest").textContent = formatHex(report.blocks.latest?.number);
    $("finalized").textContent = formatHex(report.blocks.finalized?.number);
    $("gap").textContent = report.blocks.finalityGap ?? "—";
    $("base-fee").textContent = formatGwei(report.fees.baseFee);
    $("priority-fee").textContent = formatGwei(report.fees.priorityFee);
    $("max-fee").textContent = formatGwei(report.fees.suggestedMaxFee);
    $("last-checked").textContent = `${demoMode ? "Demo fixture" : "Last checked"} ${new Date(report.network.checkedAt).toLocaleTimeString()}`;
    renderChecks(report.checks);
  } catch (error) {
    $("overall").textContent = "ERROR";
    $("overall").className = "metric-value status-fail";
    $("overall-note").textContent = error instanceof Error ? error.message : String(error);
    renderChecks([{ status: "fail", title: "Dashboard request", summary: "Unable to retrieve diagnostics.", detail: error instanceof Error ? error.message : String(error) }]);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Run network diagnostics <span aria-hidden="true">↗</span>';
  }
}

async function init() {
  try {
    const metaResponse = await fetch("/api/meta", { cache: "no-store" });
    const meta = await metaResponse.json();
    demoMode = meta.mode === "demo";
    if (demoMode) {
      $("mode-label").textContent = "SIMULATED DEMO — NOT LIVE QMS DATA";
      $("mode-label").classList.add("demo-mode");
      $("mode-dot").classList.add("demo-dot");
      $("health-eyebrow").textContent = "SIMULATED DEMO CHECKS";
    }
  } catch { /* Keep the static dashboard usable if metadata is unavailable. */ }
  await refresh();
}

$("refresh").addEventListener("click", refresh);
init();
