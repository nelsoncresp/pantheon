# Pantheon

Modular extension built **on top of [gentle-ai](https://github.com/)** for OpenCode (Claude Code adapter planned). Pantheon does not replace gentle-ai — it adds four specialized agents and a token-hygiene skill for visual, context, QA, and implementation work.

## Problem it solves

gentle-ai orchestrates well but leaves four gaps:

- **Adaptive editorial UI/UX** — most agent setups assume one CSS stack. Apollo detects the project's real visual stack (native CSS, Tailwind, or Bootstrap) and designs accordingly.
- **Aggressive token savings** — large file reads burn context. Minerva + the `pantheon-token-hygiene` skill force Engram/Codegraph lookups before file reads, telegram-style replies, and test output truncated to the last 20 lines.
- **Visual/E2E QA without touching production code** — Mars audits flows and frontend/backend contracts with Playwright MCP, complementing gentle-ai's verification and Judgment Day flows.

## Agents

| Agent | Invoke when | Notes |
|---|---|---|
| `@apollo` | Any UI/UX, view, or style decision | Stack detection first (native CSS `:root` tokens / Tailwind `@theme` / Bootstrap `--bs-*`); zero inline styles; high contrast; mobile-first; Playwright audit when available |
| `@minerva` | Locating files, symbols, or contracts before reading | Read-only (`write`/`edit`/`bash` denied); Engram + Codegraph first; returns only `path:line` and summarized contracts |
| `@mars` | QA after UI/flow changes, E2E or visual checks | Read + controlled test execution + Playwright MCP; never edits production code; reports only `[PASS]`/`[FAIL]` with `file:line`, logs truncated to 20 lines |
| `@vulcan` | Implementing code | Read/edit/write; zero inline comments or emojis; strict data/services/views separation; respects Apollo's visual tokens and detected stack |

The `pantheon-token-hygiene` skill is mandatory: query Engram (`mem_search`) and Codegraph before broad file reads, answer in telegraphic style, truncate logs/tests to the last 20 lines, and save key decisions to Engram at close.

## Requirements

- [gentle-ai](https://github.com/) installed (provides `~/.config/opencode/opencode.json`, the orchestrator, review lenses, and native agents — Pantheon never overwrites them)
- Node.js >= 18 (installer uses pure Node, no external dependencies)
- MCP servers reused from gentle-ai: `engram`, `context7`; Pantheon also fixes `mcp.servers.codegraph` → `mcp.codegraph` and adds optional `@playwright/mcp`

## Quick install (OpenCode)

```bash
# Preview every change without writing to disk
node adapters/opencode/install.mjs --dry-run

# Real install: backs up opencode.json with a timestamp, then merges non-destructively
node adapters/opencode/install.mjs
```

The installer:

1. Verifies `~/.config/opencode/opencode.json` exists (install gentle-ai first if not).
2. Creates a timestamped backup before modifying anything.
3. Parses `core/agents/*.md` frontmatter and upserts the four Pantheon agents into the `"agent"` block — native gentle-ai agents, API keys, and existing permissions are preserved.
4. Migrates the buggy `mcp.servers.codegraph` nesting to `mcp.codegraph`; merges MCPs from `overlay.json` (including `@playwright/mcp`).
5. Links `core/skills/pantheon-*` into `~/.config/opencode/skills/` (symlink/junction, copy fallback).
6. Inserts/updates the idempotent `<!-- PANTHEON:START -->` … `<!-- PANTHEON:END -->` block in `~/.config/opencode/AGENTS.md`.

Re-running the installer after a gentle-ai update is safe: merges are idempotent and non-destructive. Restart OpenCode afterwards to load the new agents and MCP servers.

## Repository architecture

```
core/                    # CLI-agnostic source of truth (pure Markdown)
  agents/                # apollo, minerva, mars, vulcan
  skills/pantheon-*/     # pantheon-token-hygiene
adapters/
  opencode/              # overlay.json, AGENTS.pantheon.md block, install.mjs
  claude/                # reserved — future phase
SPEC.md                  # design spec
```

- **`core/`** is portable Markdown with no OpenCode- or Claude-specific syntax; the `pantheon-` prefix avoids collisions with gentle-ai.
- **`adapters/opencode/`** translates the core into OpenCode (`"agent"` block injection + skill links, mirroring gentle-ai's mechanism).
- **`adapters/claude/`** is reserved for a future Claude Code port; keeping `core/` agnostic is what makes that port cheap.

See [SPEC.md](SPEC.md) for the full design.
