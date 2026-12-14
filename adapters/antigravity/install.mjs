#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync, copyFileSync, mkdirSync, cpSync, rmSync, symlinkSync, readdirSync, statSync, lstatSync, readlinkSync } from "node:fs";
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
const log = (...a) => console.log(...a);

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
function linkOrCopy(src, dest) {
  if (dryRun) return log(`[dry-run] link/copy ${src} -> ${dest}`);
  mkdirSync(dirname(dest), { recursive: true });
  backup(dest);
  const linkType = process.platform === "win32" ? (statSync(src).isDirectory() ? "junction" : "file") : "dir";
  try { rmSync(dest, { recursive: true, force: true }); symlinkSync(src, dest, linkType); }
  catch { cpSync(src, dest, { recursive: true }); console.error(`WARN: symlink failed for ${dest}; copied instead`); }
  log(`linked ${dest}`);
}

function main() {
  if (!dryRun) {
    mkdirSync(join(targetDir, "agents"), { recursive: true });
    mkdirSync(join(targetDir, "skills"), { recursive: true });
  }

  const agentsDir = join(repoRoot, "core", "agents");
  const pantheon = ["apollo", "minerva", "mars", "vulcan"];
  for (const file of readdirSync(agentsDir).filter(f => pantheon.includes(basename(f, ".md")))) {
    const src = join(agentsDir, file), dest = join(targetDir, "agents", file);
    linkOrCopy(src, dest);
  }

  const srcSkills = join(repoRoot, "core", "skills");
  for (const dir of readdirSync(srcSkills).filter(d => d.startsWith("pantheon-") && statSync(join(srcSkills, d)).isDirectory())) {
    linkOrCopy(join(srcSkills, dir), join(targetDir, "skills", dir));
  }

  const overlay = readJson(join(here, "mcp.overlay.json"));
  const mcpCfg = existsSync(mcpPath) ? readJson(mcpPath) : {};
  backup(mcpPath);
  mcpCfg.mcpServers ??= {};
  for (const [name, srv] of Object.entries(overlay.mcpServers)) {
    mcpCfg.mcpServers[name] = { ...srv, ...(mcpCfg.mcpServers[name] ?? {}) };
    log(`${dryRun ? "[dry-run] " : ""}mcpServer ${name} merged`);
  }
  if (!dryRun) mkdirSync(targetDir, { recursive: true });
  write(mcpPath, JSON.stringify(mcpCfg, null, 2) + "\n");

  const block = readFileSync(join(here, "AGENTS.pantheon.md"), "utf8").trim();
  const current = existsSync(agentsMd) ? readFileSync(agentsMd, "utf8") : "";
  backup(agentsMd);
  const marker = /<!-- PANTHEON:START -->[\s\S]*?<!-- PANTHEON:END -->/;
  const updated = marker.test(current) ? current.replace(marker, block) : (current.trim() ? current.replace(/\s*$/, "\n\n") + block + "\n" : block + "\n");
  if (!dryRun) mkdirSync(dirname(agentsMd), { recursive: true });
  write(agentsMd, updated);
  log(`${dryRun ? "[dry-run] " : ""}AGENTS.md block ${marker.test(current) ? "updated" : "inserted"}`);

  log(dryRun ? `Dry-run complete (${local ? "local" : "global"}). No files written.` : `Pantheon (Antigravity) installed at ${targetDir}.`);
}

main();
