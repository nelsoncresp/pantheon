#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync, copyFileSync, mkdirSync, cpSync, rmSync, symlinkSync, readdirSync, statSync, lstatSync, readlinkSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";

const dryRun = process.argv.includes("--dry-run");
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const cfgDir = join(homedir(), ".config", "opencode");
const cfgPath = join(cfgDir, "opencode.json");
const agentsMd = join(cfgDir, "AGENTS.md");
const skillsDir = join(cfgDir, "skills");
const log = (...a) => console.log(...a);

function write(p, content) {
  if (dryRun) return log(`[dry-run] write ${p}`);
  writeFileSync(p, content);
}
function warn(msg) { console.error(`WARN: ${msg}`); }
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
function isPlainObject(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
function mergePermissions(...sources) {
  const result = {};
  for (const src of sources) {
    if (!isPlainObject(src)) continue;
    for (const [k, v] of Object.entries(src)) {
      result[k] = isPlainObject(result[k]) && isPlainObject(v) ? mergePermissions(result[k], v) : isPlainObject(v) ? { ...v } : v;
    }
  }
  return result;
}

function parseScalar(v) {
  v = v.trim();
  if (v === "true") return true;
  if (v === "false") return false;
  if (/^-?\d+$/.test(v)) return Number(v);
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  return v;
}
function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error("frontmatter not found");
  const root = {}, stack = [{ obj: root, indent: -1 }];
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const indent = line.length - line.replace(/^ +/, "").length;
    const [rawKey, ...rest] = line.trim().split(":");
    const key = (rawKey.startsWith('"') && rawKey.endsWith('"')) || (rawKey.startsWith("'") && rawKey.endsWith("'")) ? rawKey.slice(1, -1) : rawKey;
    const val = rest.join(":").trim();
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const parent = stack[stack.length - 1].obj;
    if (val === "") { parent[key] = {}; stack.push({ obj: parent[key], indent }); }
    else parent[key] = parseScalar(val);
  }
  return { data: root, body: m[2].trim() };
}

function main() {
  if (!existsSync(cfgPath)) {
    console.error(`ERROR: ${cfgPath} not found. Install gentle-ai first (it creates opencode.json).`);
    process.exit(1);
  }
  const config = readJson(cfgPath);
  const overlay = readJson(join(here, "overlay.json"));

  backup(cfgPath);

  config.agent ??= {};
  const agentsDir = join(repoRoot, "core", "agents");
  for (const file of readdirSync(agentsDir).filter(f => f.endsWith(".md"))) {
    const name = basename(file, ".md");
    const { data, body } = parseFrontmatter(readFileSync(join(agentsDir, file), "utf8"));
    const overlayEntry = overlay.agent?.[name] ?? {};
    const entry = {
      ...(data.description ? { description: data.description } : {}),
      ...(data.mode ? { mode: data.mode } : {}),
      prompt: body,
      ...overlayEntry,
    };
    entry.permission = mergePermissions(config.agent?.[name]?.permission, data.permission, overlayEntry.permission);
    config.agent[name] = entry;
    log(`${dryRun ? "[dry-run] " : ""}agent ${name} ${config.agent[name] ? "(upsert)" : ""}`);
  }

  if (overlay.default_agent) config.default_agent = overlay.default_agent;

  config.mcp ??= {};
  if (config.mcp.servers?.codegraph) {
    config.mcp.codegraph = { ...config.mcp.servers.codegraph, ...config.mcp.codegraph, disabled: false };
    delete config.mcp.servers.codegraph;
    if (!Object.keys(config.mcp.servers).length) delete config.mcp.servers;
    log(`${dryRun ? "[dry-run] " : ""}migrated mcp.servers.codegraph -> mcp.codegraph`);
  }
  for (const [name, srv] of Object.entries(overlay.mcp ?? {})) {
    config.mcp[name] = { ...srv, ...(config.mcp[name] ?? {}) };
    log(`${dryRun ? "[dry-run] " : ""}mcp ${name} merged`);
  }

  write(cfgPath, JSON.stringify(config, null, 2) + "\n");
  log(`${dryRun ? "[dry-run] " : ""}wrote ${cfgPath}`);

  const srcSkills = join(repoRoot, "core", "skills");
  if (!dryRun) mkdirSync(skillsDir, { recursive: true });
  for (const dir of readdirSync(srcSkills).filter(d => d.startsWith("pantheon-") && statSync(join(srcSkills, d)).isDirectory())) {
    const src = join(srcSkills, dir), dest = join(skillsDir, dir);
    if (dryRun) { log(`[dry-run] link/copy skill ${dir} -> ${dest}`); continue; }
    backup(dest);
    try { rmSync(dest, { recursive: true, force: true }); symlinkSync(src, dest, process.platform === "win32" ? "junction" : "dir"); }
    catch { cpSync(src, dest, { recursive: true }); warn(`symlink failed for ${dir}; copied instead`); }
    log(`skill ${dir} linked`);
  }

  const block = readFileSync(join(here, "AGENTS.pantheon.md"), "utf8").trim();
  const current = existsSync(agentsMd) ? readFileSync(agentsMd, "utf8") : "";
  const marker = /<!-- PANTHEON:START -->[\s\S]*?<!-- PANTHEON:END -->/;
  const updated = marker.test(current) ? current.replace(marker, block) : (current.trim() ? current.replace(/\s*$/, "\n\n") + block + "\n" : block + "\n");
  backup(agentsMd);
  write(agentsMd, updated);
  log(`${dryRun ? "[dry-run] " : ""}AGENTS.md pantheon block ${marker.test(current) ? "updated" : "inserted"}`);

  log(dryRun ? "Dry-run complete. No files written." : "Pantheon installed.");
}

main();
