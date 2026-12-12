# Season selector — Step 5/5: Game page alignment + cleanup

## Context
Plan `documentation/plans/done/season-selector.md` (moved to done with this commit — feature complete). Steps 1–4 shipped season infra and filtering of club, team, player pages. A game belongs to exactly one season; the Game page must never show a selector disagreeing with its content.

## Prompt

### Frontend
- `pages/Game.tsx`:
  - `useSeason()`; after fetch, effect on `[gameSeason, season, setSeason]`: if `game.championship.season` ≠ `season` → `setSeason(gameSeason, { replace: true })` (no history entry)
  - breadcrumb "Accueil" + home/away team links → `SeasonLink`
- `components/common/SeasonSelector.tsx`: `changeSeason(next)` — if path matches `/^(?:\/club\/(\d+))?\/games\/\d+/` → `navigate(withSeason('/club/:id' or '/', next))`, else `setSeason(next)`. Deviation from plan: club games go to their club page, not Home (Home = default club).
- `components/game/TeamSection.tsx`, `components/game/PlayerTable.tsx`: `Link` → `SeasonLink`
- `pages/About.tsx`: "Saisons" paragraph in "Ce que vous trouverez"; breadcrumb → `SeasonLink`

### Docs
- `documentation/database.uml`: `season : String(9) {indexed}` (was nullable `?`)
- plan marked ✅ and moved to `documentation/plans/done/`

### Verified (headless Chrome, CDP, dev server)
- `/club/2/games/7?season=2026-27` (2025/26 game) → URL + selector rewritten to 2025/26; all 28 internal links carry it
- `/games/7` no param → `?season=2025-26`
- switch on `/club/2/games/7` → `/club/2?season=2026-27`; on `/games/7` → `/?season=2026-27`; on team page → stays
