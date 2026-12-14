#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync, copyFileSync, cpSync, rmSync, unlinkSync, readdirSync, statSync, lstatSync, readlinkSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dryRun = process.argv.includes("--dry-run");
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const cfgDir = join(homedir(), ".config", "opencode");
const cfgPath = join(cfgDir, "opencode.json");
const agentsMd = join(cfgDir, "AGENTS.md");
const skillsDir = join(cfgDir, "skills");
const pantheon = ["apollo", "minerva", "mars", "vulcan"];
const log = (...a) => console.log(...a);

if (process.argv.includes("--help")) {
  log("Usage: node uninstall.mjs [--dry-run]");
  log("Removes Pantheon agents, MCP entries, skills and the PANTHEON block from the OpenCode config. Foreign keys are preserved; dated backups are made first.");
  process.exit(0);
}

function write(p, content) {
  if (dryRun) return log(`[dry-run] write ${p}`);
  writeFileSync(p, content);
}
function readJson(p) {
  try { return JSON.parse(readFileSync(p, "utf8")); }
  catch { console.error(`ERROR: Invalid JSON in ${p}. Fix the file and re-run.`); process.exit(1); }
}
function backup(p) {
  let st;
  try { st = lstatSync(p); } catch { return; }
  const bak = `${p}.bak-${new Date().toISOString().replace(/[:.]/g, "-")}`;
  if (dryRun) return log(`[dry-run] backup ${p} -> ${bak}`);
  try { cpSync(p, bak, { recursive: true, force: true, dereference: true }); }
  catch {
    if (st.isSymbolicLink()) { try { writeFileSync(bak, readlinkSync(p)); } catch { try { copyFileSync(p, bak); } catch {} } }
    else if (st.isFile()) copyFileSync(p, bak);
    else throw new Error(`backup failed for ${p}`);
  }
  log(`Backup: ${bak}`);
}
function removePath(p) {
  if (dryRun) return log(`[dry-run] remove ${p}`);
  const st = lstatSync(p);
  if (st.isSymbolicLink()) unlinkSync(p);
  else if (st.isDirectory()) rmSync(p, { recursive: true, force: true });
  else unlinkSync(p);
  log(`removed ${p}`);
}
function stripBlock(current) {
  const marker = /<!-- PANTHEON:START -->[\s\S]*?<!-- PANTHEON:END -->\r?\n?/;
  if (!marker.test(current)) return null;
  const cleaned = current.replace(marker, "").replace(/\n{3,}/g, "\n\n").replace(/\s+$/, "");
  return cleaned.trim() ? cleaned + "\n" : "";
}

function main() {
  const overlay = readJson(join(here, "overlay.json"));
  const config = existsSync(cfgPath) ? readJson(cfgPath) : null;

  const srcSkills = join(repoRoot, "core", "skills");
  const skillDirs = readdirSync(srcSkills).filter(d => d.startsWith("pantheon-") && statSync(join(srcSkills, d)).isDirectory());

  let configChanged = false;
  if (config) {
    for (const name of pantheon) {
      if (config.agent?.[name]) {
        delete config.agent[name];
        configChanged = true;
        log(`${dryRun ? "[dry-run] " : ""}agent ${name} removed`);
      }
    }
    if (config.agent && !Object.keys(config.agent).length) delete config.agent;
    for (const name of Object.keys(overlay.mcp ?? {})) {
      if (config.mcp?.[name]) {
        delete config.mcp[name];
        configChanged = true;
        log(`${dryRun ? "[dry-run] " : ""}mcp ${name} removed`);
      }
    }
    if (config.mcp && !Object.keys(config.mcp).length) delete config.mcp;
    if (configChanged) {
      backup(cfgPath);
      write(cfgPath, JSON.stringify(config, null, 2) + "\n");
      log(`${dryRun ? "[dry-run] " : ""}wrote ${cfgPath}`);
    } else {
      log("opencode.json: no Pantheon entries found");
    }
  } else {
    log(`${cfgPath} not found; nothing to remove from config`);
  }

  for (const dir of skillDirs) {
    const dest = join(skillsDir, dir);
    if (!existsSync(dest)) continue;
    backup(dest);
    removePath(dest);
  }

  if (existsSync(agentsMd)) {
    const cleaned = stripBlock(readFileSync(agentsMd, "utf8"));
    if (cleaned === null) {
      log("AGENTS.md: no PANTHEON block found");
    } else {
      backup(agentsMd);
      write(agentsMd, cleaned);
      log(`${dryRun ? "[dry-run] " : ""}AGENTS.md PANTHEON block removed`);
    }
  }

  log(dryRun ? "Dry-run complete. No files written." : "Pantheon (OpenCode) uninstalled.");
}

main();
