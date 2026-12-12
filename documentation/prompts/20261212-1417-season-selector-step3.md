# Season selector — Step 3/5: Team page filtered

## Context
Plan `documentation/plans/season-selector.md`. Steps 1–2 shipped `SeasonService.resolve`, `SeasonContext`, `SeasonLink`, `useSeasonNavigate`, `EmptySeason`. Team page previously auto-detected latest season from player stat rows but showed all-time data.

## Prompt

### Backend
- `team.service.ts` `findOne(id, season: string | null)`:
  - `season` null → skip both queries (`rows = []`, `tsrRows = []`)
  - player stat rows query: add `champ.season = :season`
  - team stat rows (games list) query: add `innerJoin('game.group','grp')`, `innerJoin('grp.championship','champ')`, `champ.season = :season`
  - remove latest-season `reduce`; returned `season` = param
- `team.controller.ts`: inject `SeasonService`; `@Query('season')` → `resolve()`
- `team.module.ts`: import `ChampionshipModule`
- `team.service.spec.ts`: add `innerJoin` to tsr qb mock; calls pass `'2025/26'`; replace "season null when no rows" + "season picks most recent" with "filters both queries by season" + "season null → no queries, empty players/games, games_played 0"

### Frontend (`pages/Team.tsx`)
- fetch `/teams/:id?season=<url format>`, refetch on `[id, season]`
- `games_played === 0 && games.length === 0` → `EmptySeason` (hero kept)
- player name links → `SeasonLink`; game row click → `useSeasonNavigate`
- drop `seasonLabel` prop on `PageHero`

### Verified
Headless Chrome (CDP) against dev server: game row click keeps `?season=` with and without initial param. Player page links still drop it → step 4 (plan updated: `PlayerStatStrip` min/max links + `PageHero` breadcrumbs added).
