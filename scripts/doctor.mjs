#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const pantheon = ["zeus", "apollo", "minerva", "mars", "vulcan"];
let failures = 0;

if (process.argv.includes("--help")) {
  console.log("Usage: node scripts/doctor.mjs [--help]");
  console.log("Read-only checks: Node >= 20, node --check on every installer/uninstaller, free model and pinned Playwright in overlays, Pantheon skills present, README drift guard. Exit 1 if any check fails.");
  process.exit(0);
}

function report(ok, label, detail) {
  if (!ok) failures++;
  console.log(`${ok ? "[PASS]" : "[FAIL]"} ${label}${detail ? ` — ${detail}` : ""}`);
}
function readText(p) { return readFileSync(p, "utf8"); }
function readJson(p) {
  try { return JSON.parse(readText(p)); }
  catch { return null; }
}

const major = Number((process.versions.node || "0").split(".")[0]);
report(major >= 20, `Node >= 20 (running ${process.versions.node})`);

const scripts = [
  "adapters/opencode/install.mjs",
  "adapters/opencode/uninstall.mjs",
  "adapters/claude/install.mjs",
  "adapters/claude/uninstall.mjs",
  "adapters/antigravity/install.mjs",
  "adapters/antigravity/uninstall.mjs",
  "scripts/doctor.mjs",
];
for (const rel of scripts) {
  const p = join(repoRoot, rel);
  const res = spawnSync(process.execPath, ["--check", p], { encoding: "utf8" });
  report(res.status === 0, `node --check ${rel}`, res.status === 0 ? "" : (res.stderr || "").trim().split(/\r?\n/).slice(-1)[0]);
}

const overlays = [
  "adapters/opencode/overlay.json",
  "adapters/claude/mcp.overlay.json",
  "adapters/antigravity/mcp.overlay.json",
];
for (const rel of overlays) {
  const p = join(repoRoot, rel);
  if (!existsSync(p)) { report(false, `overlay ${rel}`, "missing"); continue; }
  const text = readText(p);
  const latest = /@playwright\/mcp@latest/.test(text);
  const pinned = /@playwright\/mcp@\d+\.\d+\.\d+/.test(text);
  report(pinned && !latest, `Playwright pinned in ${rel}`, latest ? "found floating tag" : pinned ? "" : "no pinned version found");
  report(!text.includes("openrouter/~anthropic"), `no paid anthropic default in ${rel}`);
}

const opencodeOverlayPath = join(repoRoot, "adapters", "opencode", "overlay.json");
const opencodeOverlay = readJson(opencodeOverlayPath);
const badModels = pantheon.filter(name => {
  const model = opencodeOverlay?.agent?.[name]?.model;
  return !model || !model.includes("free");
});
report(opencodeOverlay !== null && badModels.length === 0, "OpenCode agents default to a free model", badModels.length ? `missing/non-free: ${badModels.join(", ")}` : "");

const srcSkills = join(repoRoot, "core", "skills");
const missingSkills = ["pantheon-token-hygiene", "pantheon-visual-audit", "pantheon-context-engineering"].filter(d => {
  const skillMd = join(srcSkills, d, "SKILL.md");
  return !existsSync(skillMd);
});
report(missingSkills.length === 0, "Pantheon skills present in core/skills", missingSkills.length ? `missing: ${missingSkills.join(", ")}` : "");

const agentsDir = join(repoRoot, "core", "agents");
const presentAgents = existsSync(agentsDir) ? readdirSync(agentsDir).filter(f => f.endsWith(".md")).map(f => f.replace(/\.md$/, "")) : [];
const missingAgents = pantheon.filter(name => !presentAgents.includes(name));
report(missingAgents.length === 0, "Pantheon agents present in core/agents", missingAgents.length ? `missing: ${missingAgents.join(", ")}` : "");

const readmePath = join(repoRoot, "README.md");
if (existsSync(readmePath)) {
  const drift = [];
  readText(readmePath).split(/\r?\n/).forEach((line, i) => {
    if (/\b(planned|reserved|future)\b/i.test(line)) drift.push(i + 1);
  });
  report(drift.length === 0, "README has no adapter drift (planned/reserved/future)", drift.length ? `README.md:${drift.join(",README.md:")}` : "");
} else {
  report(false, "README.md present", "missing");
}

console.log(failures ? `Doctor: ${failures} check(s) failed.` : "Doctor: all checks passed.");
process.exit(failures ? 1 : 0);
