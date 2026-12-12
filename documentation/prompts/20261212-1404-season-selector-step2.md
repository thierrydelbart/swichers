# Season selector — Step 2/5: Club / Home filtered

## Context
Plan `documentation/plans/season-selector.md`. Step 1 shipped `SeasonService.resolve`, `SeasonContext`, `SeasonLink`. Home renders the Club page (`defaultClubId`). This step filters club info, ClubMenu W/L and news by season, adds a shared empty state, removes unused `GET /teams?club`.

## Prompt

### Backend
- `club.service.ts`:
  - `findById(id, season: string | null)`: load club teams; if none or `season` null → `teams: []`. Query games (join `ta`, `tb` selected; `grp`, `champ` joined) where team in club teams AND `champ.season = :season` (no score filter). Keep only club teams appearing in those games ("played"). W/L loop skips games with null scores.
  - `findNews(clubId, season, teamId?, category?)`: `season` null → `[]`; add `champ.season = :season` to query.
- `club.controller.ts`: inject `SeasonService`; `@Query('season')` on both endpoints → `await seasonService.resolve(season)` (absent → latest, bad format → 400).
- `club.module.ts`: import `ChampionshipModule`.
- `team.service.ts` / `team.controller.ts`: remove `findByClub` + `GET /teams` (unused by frontend); drop unused `Query` import.
- `club.service.spec.ts`: chainable query-builder mock helper; tests — only season-active teams kept + W/L (incl. unscored game → 0-0 team), season null → no query, club not found → 404, news season filter, news null season → `[]`.

### Frontend
- `components/common/EmptySeason.tsx` (new): bordered rounded box, muted "Aucune donnée pour la saison {season}" (season from `useSeason`).
- `pages/Club.tsx`:
  - `Club`: fetch `/clubs/:id?season=<url format>`, deps `[resolvedClubId, season]`
  - `ClubPage`: news fetch with `URLSearchParams` (`season` + optional `category`), deps `[clubId, season, selectedCategory]`
  - `<ClubPage key={season} />` → remount resets category filter + news on season change
  - `club.teams.length === 0` → `EmptySeason` instead of filters + feed (page header kept)
  - all game links → `SeasonLink`
- `components/common/ClubMenu.tsx`: `Link` → `SeasonLink`.

Known gap: DB with zero seasons → club page blank (season null, no fetch).
