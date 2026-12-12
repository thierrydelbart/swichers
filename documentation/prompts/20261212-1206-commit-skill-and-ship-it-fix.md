# Commit skill + ship-it fix

## Context
`.claude/skills/commit/SKILL.md` was empty (0 bytes) though CLAUDE.md and `ship-it` refer to it. `ship-it` had two steps numbered "2", a typo ("messageshould"), and its own copy of the commit format.

## Prompt
1. Write `.claude/skills/commit/SKILL.md`, based on conventions found in git history:
   - frontmatter `name: commit`, description: craft + validate commit message, use on explicit commit request or from other skills
   - rules: never commit without explicit request, never push (ship-it pushes), extremely concise
   - process: inspect diff → write message → show + ask "Good?" (skip only on explicit request) → `git add` files by name (no `-A`) → commit → show `git log --oneline -1`
   - format: `<type>: <summary>`, optional body, trailer `With: Claude <model name>` (never `Co-Authored-By`)
   - types lowercase only: feat, fix, refactor, docs, chore, test (history had `Chore`, `Feat`, `doc`, `refacto`)
   - plan step subject: `<type>: Step <n>/<total> — <summary> (<plan-name>)`, plan-name = plan file basename
   - body: skip for trivial/docs; else bullets naming endpoints/components; fixes → 1–2 lines root cause
   - example from player-page Step 3/4
2. Fix `.claude/skills/ship-it/SKILL.md`:
   - drop the inline commit-message section (duplicate "2", typo)
   - renumber: 1 validate, 2 docs, 3 prompt file, 4 commit message (delegates to `commit` skill), 5 commit and push
