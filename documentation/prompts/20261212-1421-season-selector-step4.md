# Season selector — Step 4/5: Player page filtered + hero pill removed

## Context
Plan `documentation/plans/season-selector.md`. Steps 1–3 shipped season infra, club and team filtering. Player page used private `detectSeason` (latest season from player's rows) and filtered in JS; several Player page links dropped `?season`.

## Prompt

### Backend
- `player.service.ts`:
  - `findProfile/findStats/findGames/findNews(id, season: string | null)`
  - replace `detectSeason` with private `findSeasonRows(playerId, season)`: null → `[]`; else `psrRepo.find({ where: { player: { id }, game: { group: { championship: { season } } } }, relations: game → group.championship, team_a.club, team_b.club })` (DB filter, uses `IDX_championship_season`)
  - drop JS season filtering (`seasonRows` → `rows`); news only filters `blog_title !== null`
  - profile with no rows returns `season` = param (not null)
  - `team_games_total` query keeps `c.season = :season` with the param
- `player.controller.ts`: inject `SeasonService`; `@Query('season')` → `resolve()` on 4 GETs
- `player.module.ts`: import `ChampionshipModule`
- `player.service.spec.ts`: calls pass `'2025/26'`; latest-season tests replaced by `find` `where` asserts for requested season (profile/stats/games/news) + null-season tests (profile, news); no-rows profile expects requested season

### Frontend
- `pages/Player.tsx`: `?season=` on 4 fetches, refetch on `[id, season]`; `EmptySeason` when `!stats || games_played === 0` (hero kept); team links → `SeasonLink`; drop `seasonLabel`
- `components/common/PageHero.tsx`: remove `seasonLabel` prop + pill; breadcrumbs → `SeasonLink`
- `PlayerGamesTable.tsx`: `useSeasonNavigate`
- `PlayerNewsSidebar.tsx`: `SeasonLink`
- `PlayerStatStrip.tsx`: min/max `<a href>` → `SeasonLink` (also avoids full reload)

### Verified
Headless Chrome (CDP) on dev server, player 215: 2026/27 → 18 internal links carry `?season=2026-27`, row click keeps it, no pill; 2025/26 → empty state; `2099-00` → "Aucune donnée pour la saison 2099/00". API: `?season=bad` → 400.
