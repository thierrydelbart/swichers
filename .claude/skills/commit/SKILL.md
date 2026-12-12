---
name: commit
description: Craft and validate a commit message following project conventions, then commit. Use when user explicitly asks to commit, or when another skill (e.g. ship-it) needs a commit message.
---

Craft a commit message for the staged/working changes, get validation, then commit.

## Rules

- Never commit without an explicit user request ("commit", "ship it"). Never push unless asked (ship-it pushes).
- Be extremely concise. Sacrifice grammar for brevity.

## Process

1. **Inspect changes**: `git status --short` + `git diff` (and `git diff --staged`). Identify what changed and why. Ignore unrelated files; ask if unsure whether to include them.
2. **Write the message** (format below).
3. **Validate**: show the message and file list, ask "Good?". Skip only if user explicitly said so (e.g. "ship it without prompt").
4. **Commit**: `git add` the relevant files by name (no `git add -A`), commit, show `git log --oneline -1`.

## Format

```
<type>: <summary>

<optional body>

With: Claude <model name>
```

### Subject line
- `<type>` lowercase, one of: `feat`, `fix`, `refactor`, `docs`, `chore`, `test`
- Summary: imperative or noun phrase, lowercase start unless proper noun/component name, no trailing period, ≤ 72 chars
- Plan step: `<type>: Step <n>/<total> — <summary> (<plan-name>)`
  - e.g. `feat: Step 2/4 — stats endpoint + stat strip (player-page)`
  - `<plan-name>` = plan file basename in `documentation/plans/`
- Non-step work tied to a plan may append `(<plan-name>)`
- Use `—` (em dash) after the step number, `+` to join parts

### Body
- Skip for trivial/docs-only commits
- Otherwise bullet list (`- `), one line per notable change: endpoints, components, behavior changes, migrations, tests added
- Name endpoints (`GET /players/:id/stats`) and components (`PlayerStatStrip`) explicitly
- For fixes: 1–2 lines on root cause instead of bullets

### Trailer
- Last line: `With: Claude <model name>` (e.g. `With: Claude Opus 5.5`) — never `Co-Authored-By`

## Example

```
feat: Step 3/4 — games endpoint + games table (player-page)

- GET /players/:id/games: season rows sorted DESC, opponent/won/badge computed
- PlayerGamesTable: 9-col table, starter dot, V/D badge, row click → game
- Two-col layout in Player.tsx; team labels linked to /teams/:id

With: Claude Opus 5.5
```
