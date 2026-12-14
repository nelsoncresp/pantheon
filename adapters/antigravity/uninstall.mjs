#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync, copyFileSync, cpSync, rmSync, unlinkSync, readdirSync, statSync, lstatSync, readlinkSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";

const dryRun = process.argv.includes("--dry-run");
const local = process.argv.includes("--local");
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const targetDir = local ? join(process.cwd(), ".agent") : join(homedir(), ".gemini", "antigravity");
const agentsMd = local ? join(process.cwd(), "AGENTS.md") : join(targetDir, "AGENTS.md");
const mcpPath = join(targetDir, "mcp_config.json");
const pantheon = ["apollo", "minerva", "mars", "vulcan"];
const log = (...a) => console.log(...a);

if (process.argv.includes("--help")) {
  log("Usage: node uninstall.mjs [--local] [--dry-run]");
  log("Removes Pantheon agents, skills, MCP entries and the PANTHEON block. Foreign keys are preserved; dated backups are made first.");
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
  const overlay = readJson(join(here, "mcp.overlay.json"));
  const mcpCfg = existsSync(mcpPath) ? readJson(mcpPath) : null;

  const agentsDir = join(repoRoot, "core", "agents");
  for (const file of readdirSync(agentsDir).filter(f => pantheon.includes(basename(f, ".md")))) {
    const dest = join(targetDir, "agents", file);
    if (!existsSync(dest)) continue;
    backup(dest);
    removePath(dest);
  }

  const srcSkills = join(repoRoot, "core", "skills");
  for (const dir of readdirSync(srcSkills).filter(d => d.startsWith("pantheon-") && statSync(join(srcSkills, d)).isDirectory())) {
    const dest = join(targetDir, "skills", dir);
    if (!existsSync(dest)) continue;
    backup(dest);
    removePath(dest);
  }

  if (mcpCfg) {
    let changed = false;
    for (const name of Object.keys(overlay.mcpServers ?? {})) {
      if (mcpCfg.mcpServers?.[name]) {
        delete mcpCfg.mcpServers[name];
        changed = true;
        log(`${dryRun ? "[dry-run] " : ""}mcpServer ${name} removed`);
      }
    }
    if (changed) {
      if (mcpCfg.mcpServers && !Object.keys(mcpCfg.mcpServers).length) delete mcpCfg.mcpServers;
      backup(mcpPath);
      write(mcpPath, JSON.stringify(mcpCfg, null, 2) + "\n");
      log(`${dryRun ? "[dry-run] " : ""}wrote ${mcpPath}`);
    } else {
      log(`${mcpPath}: no Pantheon entries found`);
    }
  } else {
    log(`${mcpPath} not found; nothing to remove from MCP config`);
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

  log(dryRun ? `Dry-run complete (${local ? "local" : "global"}). No files written.` : `Pantheon (Antigravity) uninstalled from ${targetDir}.`);
}

main();
