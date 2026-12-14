# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Agent Context Engineering flow: local learning mailbox
  (`.pantheon/learnings/pending/`, git-ignored), @minerva as curator
  verifying notes against code, human approval before Engram activation;
  documented in the new `pantheon-context-engineering` skill and the
  Pantheon constitution block. README banner (`assets/bannersvg.svg`).
- `zeus` primary orchestrator agent (Gentle ODD base + Pantheon routing
  constitution) as the default agent in OpenCode; the OpenCode installer now
  honors `default_agent` from the overlay.

### Changed

- Raise the Node.js floor from 18 to 20 LTS; the CI smoke matrix now runs
  on Node 20 and 22. The historical 1.0.0 entries below that still mention
  Node 18 are preserved as released and are superseded by this floor.
- Document Antigravity as a manual route (merge
  `adapters/antigravity/mcp.overlay.json` into
  `~/.gemini/config/mcp_config.json` by hand; no Pantheon installer and no
  extra installs). The Antigravity installer/uninstaller in the repo are
  marked experimental and not supported, and no agent/skill path is claimed
  as confirmed for Antigravity.

## [1.0.0] - 2026-12-14

First public release of Pantheon, a modular extension built on top of
gentle-ai for OpenCode, Claude Code, and Antigravity.

### Added

- Four specialized agents in `core/agents/`: `apollo` (UI/UX), `minerva`
  (context mapping), `mars` (QA) and `vulcan` (strict implementation).
- Two skills in `core/skills/`: `pantheon-token-hygiene` and
  `pantheon-visual-audit` (Playwright MCP audit protocol).
- Three adapters, one per CLI: `adapters/opencode/`,
  `adapters/claude/`, and `adapters/antigravity/`, each with a pure Node
  (>= 18, zero dependencies) installer.
- OpenCode route defaults all four agents to the free
  `opencode/muse-ember-1.1-free` model.
- Playwright MCP pinned to `@playwright/mcp@0.0.87` in every adapter
  overlay (never a floating tag).
- Safe installers: real `--dry-run` (zero writes), dated backup of every
  file before it is modified or deleted, non-destructive merge that
  preserves foreign keys, agents, providers and credentials, idempotent
  re-runs, and a clean `ERROR: Invalid JSON ...` failure with exit code 1.
- Symmetric uninstallers (`uninstall.mjs` per adapter) with the same
  `--dry-run` and dated-backup guarantees; `--local` installs uninstall
  with the same flag used at install time.
- `scripts/doctor.mjs`: read-only verification (Node >= 18, syntax check
  of every installer/uninstaller, free-model and pinned-Playwright
  overlay checks, Pantheon skills present, README drift guard).
- CI smoke workflow (`.github/workflows/smoke.yml`) running syntax checks
  and sandboxed dry-runs on Node 18 and 20 for every push and pull request.
- MIT `LICENSE`, `VERSION` file, and this changelog.

[1.0.0]: https://github.com/pantheon/agents-nel/releases/tag/v1.0.0
