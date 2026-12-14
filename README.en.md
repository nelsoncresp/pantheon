<div align="center">

# Pantheon

[![Español ](https://img.shields.io/badge/_Español-README.md-blue?style=for-the-badge)](README.md)
[![English ](https://img.shields.io/badge/_English-README.en.md-lightgrey?style=for-the-badge)](README.en.md)

![Version](https://img.shields.io/badge/version-1.0.0-2ea44f?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)
![Node](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js)
![Agents](https://img.shields.io/badge/agents-5%20%7C%20zeus%20%2B%204-gold?style=flat-square)

</div>

<p align="center">
  <img src="assets/bannersvg.svg" alt="Pantheon — Zeus, Apollo, Minerva, Mars, Vulcan" width="100%">
</p>

Modular extension built **on top of gentle-ai** for OpenCode, Claude Code, and Antigravity. Pantheon does not replace gentle-ai — it adds a primary orchestrator (`zeus`) plus four specialized agents (`apollo`, `minerva`, `mars`, `vulcan`) and three skills (`pantheon-token-hygiene`, `pantheon-visual-audit`, `pantheon-context-engineering`) for visual design, context mapping, QA, and strict implementation work.

This repository contains no application or frontend. It is a configuration package: small Node installers that merge Pantheon agents, skills, and MCP servers into the config of the CLI you already use (OpenCode and Claude Code). Antigravity is a manual route with no supported Pantheon installer: see "Antigravity" below.

## Agents

| Agent | Invoke when | Notes |
|---|---|---|
| `@apollo` | Any UI/UX, view, or style decision | Stack detection first (native CSS `:root` tokens / Tailwind `@theme` / Bootstrap `--bs-*`); zero inline styles; high contrast; mobile-first; Playwright visual audit when available. In OpenCode its edit permission is extension-scoped (style/template files only, never logic files such as `.ts`/`.js`) |
| `@minerva` | Locating files, symbols, or contracts before reading | Read-only (`write`/`edit`/`bash` denied); Engram + Codegraph first; returns only `path:line` and summarized contracts |
| `@mars` | QA after UI/flow changes, E2E or visual checks | Read-only on production code; reports only `[PASS]`/`[FAIL]` with `file:line`, logs truncated to 20 lines. In OpenCode its `bash` permission is an allowlist (`npx playwright*`, `npm test*`, `npm run test*`, `node --test*`), not unrestricted |
| `@vulcan` | Implementing code | Read/edit/write; zero inline comments or emojis; strict data/services/views separation; respects Apollo's visual tokens and detected stack |

Skills:

- `pantheon-token-hygiene` (mandatory) — query Engram (`mem_search`) and Codegraph before broad file reads, answer in telegraphic style, truncate logs/tests to the last 20 lines, and save key decisions to Engram at close.
- `pantheon-visual-audit` — Playwright MCP audit protocol used by `@apollo` and `@mars`: reuse an already-running dev server or start one non-blocking, inspect viewports 375x812 and 1440x900, accessibility tree before screenshots, telegraphic findings.

## Which adapter do I use?

| Your CLI | Route | gentle-ai needed first? |
|---|---|---|
| OpenCode | `adapters/opencode/install.mjs` | Yes — it creates `opencode.json` |
| Claude Code | `adapters/claude/install.mjs` | No |
| Antigravity | Manual — merge `adapters/antigravity/mcp.overlay.json` into `~/.gemini/config/mcp_config.json` (no Pantheon installer, no extra installs) | No |

The OpenCode and Claude Code installers are pure Node (>= 20), with no external dependencies. Their status differs: OpenCode is verified end-to-end; the Claude Code installer exists but was not verified with a live Claude CLI in the audit. Antigravity has no supported installer route — `adapters/antigravity/install.mjs` exists in the repo but is experimental and not supported; use the manual steps below.

Common requirements: a clone/copy of this repository on disk for every route. The OpenCode and Claude Code installer routes also need Node.js >= 20. The Antigravity manual route needs neither Node nor the `agy` CLI.

## Prerequisite: gentle-ai

Pantheon does **not** replace gentle-ai — it builds on top of it. For the OpenCode route, gentle-ai is required first: it provides `~/.config/opencode/opencode.json`, the orchestrator, the review lenses, the native agents, and the `engram`, `context7`, and `codegraph` MCP registrations the Pantheon agents use. Without gentle-ai, Pantheon installs nothing in OpenCode (the installer exits with an error and writes nothing).

**Install manual (faithful summary of the official site):**

- **Official site:** <https://gentlemanprogramming.com/> — the full stack (Gentle AI, Engram, Gentle Shell, Guardian Angel) and its documentation.
- **Repository:** <https://github.com/Gentleman-Programming/gentle-ai> — MIT source code and detailed per-OS steps.
- **macOS (Homebrew):** `brew install gentleman-programming/tap/gentle-ai`
- **macOS / Linux (curl):** `curl -fsSL https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/scripts/install.sh | bash` — installs the stable release and adds its directory to your shell `PATH` if needed.
- **Windows (PowerShell, from source):** `go install github.com/gentleman-programming/gentle-ai/v5/cmd/gentle-ai@v5.2.0` — official Windows binaries and Scoop are temporarily unavailable until publicly trusted Authenticode signing is enforced; on Windows it installs (and upgrades) from source with Go. `go install` never changes your `PATH`: if `gentle-ai` is not found afterwards, add `$(go env GOPATH)/bin` (or your `GOBIN`) once and open a new terminal.
- **Beta channel (any OS with Go):** `curl -fsSL https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/scripts/install.sh | bash -s -- --channel beta` on macOS/Linux, or the equivalent `go install` on Windows.
- **General requirements:** Node.js 18+ and npm, Git 2.38+, your coding agent (OpenCode, Claude Code, etc.) already on your `PATH`, plus Go 1.25.10+ on Windows.
- **After installing**, run `gentle-ai` and pick your agents and preset: gentle-ai configures the agents you already have; it never installs one for you.

> If gentle-ai is already working in your OpenCode — the usual case after a normal install — there is nothing else to do: go straight to your adapter's quickstart.

## Quickstart

### OpenCode

Requirements: gentle-ai installed first (it provides `~/.config/opencode/opencode.json`, the orchestrator, review lenses, and native agents — Pantheon never overwrites them). If `opencode.json` is missing, the installer exits with an error saying so and writes nothing.

Windows PowerShell:

```powershell
cd C:\path\to\Agents-nel
node adapters/opencode/install.mjs --dry-run
node adapters/opencode/install.mjs
```

macOS / Linux:

```bash
cd ~/path/to/Agents-nel
node adapters/opencode/install.mjs --dry-run
node adapters/opencode/install.mjs
```

Verification:

1. `~/.config/opencode/opencode.json` now contains `agent.apollo`, `agent.minerva`, `agent.mars`, and `agent.vulcan`, plus a backup file named `opencode.json.bak-<timestamp>` next to it.
2. `~/.config/opencode/skills/` contains the linked `pantheon-token-hygiene` and `pantheon-visual-audit` skills.
3. `~/.config/opencode/AGENTS.md` contains the `<!-- PANTHEON:START -->` block.

Next step: in OpenCode run `/reload` — that reloads the config in the running session. Do **not** restart OpenCode. Then ask the orchestrator to delegate to `@minerva`, `@apollo`, `@mars`, or `@vulcan`.

### Claude Code

Requirements: Claude Code installed. The installer works globally (default, `~/.claude`) or per project with `--local` (`./.claude` in the current directory).

Windows PowerShell:

```powershell
cd C:\path\to\Agents-nel
node adapters/claude/install.mjs --dry-run
node adapters/claude/install.mjs # global: ~/.claude
# or, inside your project:
node adapters/claude/install.mjs --local # local: ./.claude + ./.mcp.json
```

macOS / Linux:

```bash
cd ~/path/to/Agents-nel
node adapters/claude/install.mjs --dry-run
node adapters/claude/install.mjs # global: ~/.claude
# or, inside your project:
node adapters/claude/install.mjs --local # local: ./.claude + ./.mcp.json
```

Verification:

1. `agents/apollo.md`, `agents/minerva.md`, `agents/mars.md`, and `agents/vulcan.md` exist under the target `.claude/agents/` folder.
2. The MCP config (`~/.claude.json` globally, `./.mcp.json` with `--local`) contains `mcpServers` entries for `engram`, `context7`, `codegraph`, and `playwright`.
3. `.claude/CLAUDE.md` contains the `<!-- PANTHEON:START -->` block, and dated `.bak-<timestamp>` backups were created for every pre-existing file that was replaced.

Next step: start a new Claude Code session (global install: from any directory; local install: from the project directory) and ask it to delegate to the Pantheon subagents.

### Antigravity

Manual route, in 4 steps — no Pantheon installer and no extra installs. Do not use `adapters/antigravity/install.mjs` as a supported route: that installer exists in the repo but is experimental and not supported. The Antigravity CLI (`agy`) is not a requirement either: without it, editing the JSON by hand is enough.

1. **Merge the MCP overlay (verified path).** Open or create `~/.gemini/config/mcp_config.json` (Windows: `%USERPROFILE%\.gemini\config\mcp_config.json`). Merge the contents of `adapters/antigravity/mcp.overlay.json` — the `mcpServers` entries for `engram`, `context7`, `codegraph`, and `playwright` — into the existing `mcpServers` object in that file (create `mcpServers` if it is absent). Merge, do not overwrite: servers already configured there stay untouched. This `config/` location is the only MCP path verified in the audit.
2. **Verify the MCP servers.** If you already have `agy`, run `agy mcp list` and confirm the merged servers are listed as enabled. Otherwise open Antigravity and check its MCP servers there.
3. **Copy the agents and skills.** Copy `core/agents/*.md` (`apollo.md`, `minerva.md`, `mars.md`, `vulcan.md`) and `core/skills/pantheon-*` to wherever your Antigravity installation reads agents and skills, according to its own documentation. No agent path is confirmed here: in the audit, `agy agents` listed no agents from any of the candidate locations tested.
4. **Treat missing agents as expected, not as your error.** If your Antigravity does not list the copied agents, that matches the audit result described above; it is not a mistake in your copy step. Only the MCP merge in step 1 is verified today.

Caveat — `permission:` frontmatter: the files in `core/agents/` carry an OpenCode-style `permission:` block. On this route it is copied verbatim: Antigravity does not enforce or translate it, so those permission restrictions do not apply here.

## What the installers do

The OpenCode and Claude Code installers follow the same contract:

1. **Dry-run first.** `--dry-run` prints every intended change and writes nothing — it creates no files and no directories.
2. **Dated backup before touching anything.** Every file about to be overwritten or deleted (configs, agents, skills, instruction files) is first copied to `<name>.bak-<ISO timestamp>` next to the original.
3. **Non-destructive merge.** Foreign keys, native agents, providers, and API keys already in your config are preserved. For MCP servers, the overlay only fills in what is missing: a `command`, `args`, or `url` you customized yourself always wins over the overlay. In OpenCode, agent permissions are deep-merged, so existing permission keys are not lost.
4. **Idempotent.** Re-running an installer (for example after a gentle-ai update) updates only Pantheon-owned entries and never duplicates instruction blocks.
5. **OpenCode only:** the buggy `mcp.servers.codegraph` nesting is migrated to a direct `mcp.codegraph` entry with `disabled: false`.

Invalid JSON in an existing config is a clean failure for the OpenCode and Claude Code installers: the installer prints `ERROR: Invalid JSON in <path>. Fix the file and re-run.` and exits with code 1, without a stack trace. Fix the JSON and re-run; installs are safe to repeat. The Antigravity manual route has no installer running this check — if your merged JSON is invalid, fix it by hand before verifying the MCP list.

## Uninstall

The OpenCode and Claude Code adapters ship a symmetric `uninstall.mjs` next to their installer. It removes only Pantheon-owned entries — the Pantheon agents, the MCP servers from that adapter's overlay, the linked `pantheon-*` skills, and the `<!-- PANTHEON:START -->` block — while foreign keys, agents, providers, and credentials in your config stay untouched. Every file is backed up to a dated `.bak-<timestamp>` copy before it is modified or deleted, and `--dry-run` prints every intended change while writing nothing. Use the same flag you used at install time (`--local` for per-project installs). The Antigravity manual route has no supported uninstaller command; remove it by hand as described under "Antigravity" below.

OpenCode:

```powershell
node adapters/opencode/uninstall.mjs --dry-run
node adapters/opencode/uninstall.mjs
```

Then run `/reload` in OpenCode (do not restart it).

Claude Code:

```powershell
node adapters/claude/uninstall.mjs --dry-run
node adapters/claude/uninstall.mjs # global: ~/.claude
node adapters/claude/uninstall.mjs --local # local: ./.claude + ./.mcp.json
```

Antigravity (manual route):

Remove the Pantheon entries by hand: delete the `mcpServers` entries you merged from `adapters/antigravity/mcp.overlay.json` (`engram`, `context7`, `codegraph`, `playwright`) from `~/.gemini/config/mcp_config.json` — unless you use those servers for something else — and delete the copies of `core/agents/*.md` and `core/skills/pantheon-*` you placed in step 3. The repo's `adapters/antigravity/uninstall.mjs` is experimental and not supported, like its installer; it is not a route documented here.

Invalid JSON in an existing config fails the same clean way for the OpenCode and Claude Code uninstallers as for their installers (`ERROR: Invalid JSON in <path>. Fix the file and re-run.`, exit code 1, nothing modified) — fix the file, then re-run.

## Verify (doctor)

```powershell
node scripts/doctor.mjs
```

The doctor is read-only — it writes nothing. It prints `[PASS]`/`[FAIL]` per check and exits with code 1 if any check fails: Node >= 20, `node --check` on the adapter install/uninstall scripts and itself, pinned Playwright (and no paid anthropic default) in every overlay, the free OpenCode model default, the `pantheon-*` skills and agents present in `core/`, and a README drift guard. Run it after cloning, and again after any edit to an overlay or installer. A passing syntax check on the experimental Antigravity scripts does not make them a supported route.

## Where configs live

| Route | Scope | Files |
|---|---|---|
| OpenCode | Global | `%USERPROFILE%\.config\opencode\opencode.json` and `AGENTS.md` on Windows; `~/.config/opencode/opencode.json` and `AGENTS.md` on macOS/Linux |
| Claude Code | Global | `%USERPROFILE%\.claude\` (`agents/`, `skills/`, `CLAUDE.md`) and `%USERPROFILE%\.claude.json` on Windows; `~/.claude/` and `~/.claude.json` on macOS/Linux |
| Claude Code | `--local` | `./.claude/` (`agents/`, `skills/`, `CLAUDE.md`) and `./.mcp.json` in the current directory |
| Antigravity | Manual (MCP, verified) | `~/.gemini/config/mcp_config.json` — merge `adapters/antigravity/mcp.overlay.json` into it; do not overwrite existing servers |
| Antigravity | Manual (agents/skills) | Copy `core/agents/*.md` and `core/skills/pantheon-*` where Antigravity reads them, per its documentation; no path confirmed in the audit (`agy agents` listed none from the locations tested) |

Playwright MCP runs pinned via `npx -y @playwright/mcp@0.0.87` in the OpenCode and Claude Code overlays and in the Antigravity overlay used by the manual merge. The first launch downloads that exact version from the npm registry; to move to a newer version, edit the version string in the adapter's overlay file, then re-run the installer (OpenCode/Claude Code) or re-merge by hand into `~/.gemini/config/mcp_config.json` (Antigravity).

## Troubleshooting

- **`ERROR: ...opencode.json not found. Install gentle-ai first`** — OpenCode only. Install gentle-ai first, then re-run the Pantheon installer.
- **`ERROR: Invalid JSON in <path>. Fix the file and re-run.`** — your existing config file has a JSON syntax error (a trailing comma is the usual cause). For the OpenCode and Claude Code installers, fix it, then re-run the installer: nothing about the merge half-applies there, because the installer stops cleanly with exit code 1 before writing. On the Antigravity manual route there is no installer check — fix the JSON in `~/.gemini/config/mcp_config.json` by hand and verify the MCP list again.
- **Agents do not appear** — in OpenCode, run `/reload` (do not restart). Then verify the agent keys exist in the config at the path for your OS (see table above), and re-run the installer. For Claude Code, start a new session from the directory where you installed (project directory for `--local` installs). For Antigravity, agents not being listed is the expected audit result today (see step 4 above), not a sign you copied wrong; the verified part of that route is the MCP merge.
- **Model / credits errors in OpenCode** — by default all five Pantheon agents use the free `opencode/muse-ember-1.1-free` model (see `"model"` per agent in `adapters/opencode/overlay.json`). Free models can hit credit or rate limits. To use another model, change the `"model"` value in that overlay file before re-running the installer. Claude Code and Antigravity routes use your own CLI's models and auth, which this package does not set.
- **`WARN: symlink failed ... copied instead`** — OpenCode and Claude Code installers only. Windows without Developer Mode or admin rights cannot create symlinks. This is normal: the installer falls back to copying files, and re-running refreshes the copies (with dated backups of the previous ones).
- **Playwright MCP does not start** — it is fetched on first launch with `npx -y @playwright/mcp@0.0.87`, which needs network access to the npm registry once. Check `node --version` is >= 20 and that `npx` works, then start a new session.

## FAQ

**Do I need a paid account?**

Not to install Pantheon: the OpenCode and Claude Code installers are pure Node scripts with no dependencies, and the Antigravity route is a manual file edit (Node and `agy` are not required for it). The OpenCode route defaults to the free `opencode/muse-ember-1.1-free` model (changeable in `adapters/opencode/overlay.json`). Claude Code and Antigravity routes use whatever models and authentication your own Claude Code / Antigravity setup provides; gentle-ai (required for the OpenCode route) has its own requirements — see its documentation.

**Will it overwrite my existing config?**

No. The OpenCode and Claude Code installers back up each file they are about to modify or replace to a dated `.bak-<timestamp>` copy first, merge non-destructively (your custom MCP `command`/`args`/`url` values and all foreign keys survive), and only update Pantheon-owned entries; `--dry-run` shows every change before anything is written. The Antigravity manual route has no installer and no automatic backup: merging the overlay by hand as instructed (add the missing `mcpServers` entries, never overwrite existing servers) is what keeps your existing Antigravity config intact.

**How do I know it worked?**

Run the verification steps for your route above. For OpenCode and Claude Code: the five agent definitions exist, the MCP config lists `playwright`, instruction markdown contains the `PANTHEON:START` block, and dated backups were created. For Antigravity: the merged servers are listed by `agy mcp list` (if you have `agy`) or in Antigravity's MCP view — agents not being listed yet is expected today, as described in the manual steps. In OpenCode, run `/reload` and delegate a small read-only task to `@minerva` (for example: "locate where X is defined") to see it answer with `path:line` references only.

## Cross-session learning (Context Engineering)

Agents learn through a gatekeeper, inspired by **Agentic Context Engineering**: when an agent fixes something, it does not save the lesson straight to memory — it drops a note in a local mailbox (`.pantheon/learnings/pending/`, git-ignored). @minerva acts as curator: it verifies each note against the real code (`path:line`) and marks it ready or for discard. Only after your explicit approval does the note enter Engram's active memory, so every new session starts already knowing what was fixed before — and no agent can pollute the base with a bad rule without your sign-off. Full detail in the `pantheon-context-engineering` skill.

## Credits

Pantheon stands on a foundation that is not ours: **[gentle-ai](https://github.com/Gentleman-Programming/gentle-ai)** and its **[Gentleman Programming](https://gentlemanprogramming.com/)** ecosystem, created by **Alan Buscaglia** and a community of thousands of developers. The ODD workflow, Engram-backed memory, curated skills, and evidence-based review that Zeus and the other Pantheon gods build on all come from them. Thank you for opening the path — this project is a respectful extension of that work, not a replacement.

## License and distribution

Pantheon is released under the MIT License — see [LICENSE](LICENSE). The current version is recorded in [VERSION](VERSION) (see [CHANGELOG.md](CHANGELOG.md) for what changed in each release). Distribution is the repository itself: clone or copy it, run `node scripts/doctor.mjs` to verify your checkout, then run the installer for OpenCode or Claude Code — or follow the Antigravity manual steps. Nothing is published to a package registry; the version string lives in `VERSION` and in the changelog, not in a registry tag.

## Repository architecture

```
core/ # CLI-agnostic source of truth (pure Markdown)
 agents/ # zeus.md, apollo.md, minerva.md, mars.md, vulcan.md (no pantheon- prefix)
 skills/
 pantheon-token-hygiene/ # SKILL.md
 pantheon-visual-audit/ # SKILL.md
adapters/
 opencode/ # overlay.json, AGENTS.pantheon.md, install.mjs, uninstall.mjs
 claude/ # mcp.overlay.json, CLAUDE.pantheon.md, install.mjs, uninstall.mjs
 antigravity/ # mcp.overlay.json (manual route), AGENTS.pantheon.md, install.mjs + uninstall.mjs (experimental, not supported)
scripts/
 doctor.mjs # read-only verification (node scripts/doctor.mjs)
SPEC.md # design spec
README.md # this guide
CHANGELOG.md # release notes
LICENSE # MIT
VERSION # current version
```

- **`core/`** is Markdown (with one OpenCode carryover, below). Agent files carry no `pantheon-` prefix (plain `apollo.md`); skills keep the `pantheon-` prefix to avoid collisions with gentle-ai skills. Agent files include an OpenCode-style `permission:` frontmatter block, copied verbatim to the other CLIs: Claude Code and Antigravity do not translate or enforce it.
- **`adapters/opencode/`** injects the agents into the `"agent"` block of `opencode.json`, links the skills, and writes the Pantheon constitution block into `AGENTS.md`.
- **`adapters/claude/`** copies the agents and links the skills under `.claude/`, merges MCP servers, and writes the block into `CLAUDE.md`.
- **`adapters/antigravity/`** supplies `mcp.overlay.json` for the manual route: merge it by hand into `~/.gemini/config/mcp_config.json`, the only MCP path verified in the audit. Its `install.mjs`/`uninstall.mjs` are experimental and not supported, and no agent/skill path is confirmed (`agy agents` listed none from the locations tested).

See [SPEC.md](SPEC.md) for the full design.
