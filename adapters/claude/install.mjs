#!/usr/bin/env node
// Pantheon Claude Code adapter installer — pure Node, no deps, cross-platform.
// Global (~/.claude) by default; --local installs into ./.claude. Supports --dry-run.
import { existsSync, readFileSync, writeFileSync, copyFileSync, mkdirSync, cpSync, rmSync, symlinkSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";

const dryRun = process.argv.includes("--dry-run");
const local = process.argv.includes("--local");
const here = dirname(fileURLToPath(import.meta.url)); // adapters/claude
const repoRoot = resolve(here, "..", "..");
const targetDir = local ? join(process.cwd(), ".claude") : join(homedir(), ".claude");
const claudeMd = join(targetDir, "CLAUDE.md");
const mcpPath = local ? join(process.cwd(), ".mcp.json") : join(homedir(), ".claude.json");
const log = (...a) => console.log(...a);

function write(p, content) {
  if (dryRun) return log(`[dry-run] write ${p}`);
  writeFileSync(p, content);
}
function backup(p) {
  if (!existsSync(p)) return;
  const bak = `${p}.bak-${new Date().toISOString().replace(/[:.]/g, "-")}`;
  if (dryRun) log(`[dry-run] backup ${p} -> ${bak}`);
  else { copyFileSync(p, bak); log(`Backup: ${bak}`); }
}
function linkOrCopy(src, dest) {
  if (dryRun) return log(`[dry-run] link/copy ${src} -> ${dest}`);
  mkdirSync(dirname(dest), { recursive: true });
  try { rmSync(dest, { recursive: true, force: true }); symlinkSync(src, dest, process.platform === "win32" ? "junction" : "dir"); }
  catch { cpSync(src, dest, { recursive: true }); console.error(`WARN: symlink failed for ${dest}; copied instead`); }
  log(`linked ${dest}`);
}

function main() {
  mkdirSync(join(targetDir, "agents"), { recursive: true });
  mkdirSync(join(targetDir, "skills"), { recursive: true });

  // 1) Agents: copy core/agents/*.md -> <target>/agents/ (keep Claude-compatible frontmatter)
  const agentsDir = join(repoRoot, "core", "agents");
  const pantheon = ["apollo", "minerva", "mars", "vulcan"];
  for (const file of readdirSync(agentsDir).filter(f => pantheon.includes(basename(f, ".md")))) {
    const src = join(agentsDir, file), dest = join(targetDir, "agents", file);
    backup(dest); linkOrCopy(src, dest);
  }

  // 2) Skills: link core/skills/pantheon-* -> <target>/skills/
  const srcSkills = join(repoRoot, "core", "skills");
  for (const dir of readdirSync(srcSkills).filter(d => d.startsWith("pantheon-") && statSync(join(srcSkills, d)).isDirectory())) {
    linkOrCopy(join(srcSkills, dir), join(targetDir, "skills", dir));
  }

  // 3) MCP: non-destructive merge of mcp.overlay.json into mcp config
  const overlay = JSON.parse(readFileSync(join(here, "mcp.overlay.json"), "utf8"));
  const mcpCfg = existsSync(mcpPath) ? JSON.parse(readFileSync(mcpPath, "utf8")) : {};
  backup(mcpPath);
  mcpCfg.mcpServers ??= {};
  for (const [name, srv] of Object.entries(overlay.mcpServers)) {
    mcpCfg.mcpServers[name] = { ...(mcpCfg.mcpServers[name] ?? {}), ...srv };
    log(`${dryRun ? "[dry-run] " : ""}mcpServer ${name} merged`);
  }
  write(mcpPath, JSON.stringify(mcpCfg, null, 2) + "\n");

  // 4) CLAUDE.md: insert/update idempotent PANTHEON block
  const block = readFileSync(join(here, "CLAUDE.pantheon.md"), "utf8").trim();
  const current = existsSync(claudeMd) ? readFileSync(claudeMd, "utf8") : "";
  backup(claudeMd);
  const marker = /<!-- PANTHEON:START -->[\s\S]*?<!-- PANTHEON:END -->/;
  const updated = marker.test(current) ? current.replace(marker, block) : (current.trim() ? current.replace(/\s*$/, "\n\n") + block + "\n" : block + "\n");
  write(claudeMd, updated);
  log(`${dryRun ? "[dry-run] " : ""}CLAUDE.md block ${marker.test(current) ? "updated" : "inserted"}`);

  log(dryRun ? `Dry-run complete (${local ? "local" : "global"}). No files written.` : `Pantheon (Claude) installed at ${targetDir}.`);
}

main();
