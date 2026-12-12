# Season Selector

## Goal
Global season selector in the header. All public pages filtered by selected season — never mix data from different seasons.

## Decisions
- Carrier: URL query param `?season=2025-26` + `SeasonContext` (reads `useSearchParams`)
- URL format `2025-26` ↔ DB format `2025/26` (`championship.season`, unchanged)
- No param → latest season with data (max `championship.season`)
- Selector: compact dropdown in header (`Layout.tsx`), right side, seasons desc, label `2025/26`
  - single season → static label
  - hidden on `/admin`; visible elsewhere (About included)
- `PageHero` season pill removed (redundant)
- Entity (Team / Player / Club) with no data in season → page kept + empty state "Aucune donnée pour la saison 2025/26"
- Game page: selector aligned on game's own season (URL param rewritten)
- Lists (club teams, ClubMenu, news): only entities with ≥1 game in season; W/L, averages, news computed on season games only
- Admin: unfiltered (imports, games, players)
- Links: `<SeasonLink>` + `useSeasonNavigate` propagate `?season=` on all internal links
- Switching season: stay on page + refetch; exception Game page → Home (`/games/:id` → `/`, `/club/:id/games/:id` → `/club/:id`)
- Team page championships list → selected season only

## API
| Method | Path | Change |
|---|---|---|
| GET | `/seasons` | new — `["2025/26", "2024/25"]` desc |
| GET | `/clubs/:id` | `?season` |
| GET | `/clubs/:id/news` | `?season` |
| GET | `/teams` | removed (unused) |
| GET | `/teams/:id` | `?season` |
| GET | `/players/:id` (+ `/stats`, `/games`, `/news`) | `?season`, replaces `detectSeason` |
| GET | `/games/:id` | unchanged — returns game's `season` |

`season` param rules: optional; absent → latest; invalid format (not `YYYY-YY`) → 400; valid but unknown → empty results.

---

## ✅ Step 1/5 — Season foundation + header selector

Selector visible and functional (URL updates), pages not filtered yet.

### Backend
- `SeasonService` in championship module:
  - `list()` → distinct `championship.season` desc
  - `latest()` → first of `list()` or `null`
  - `resolve(param?: string)` → validates `YYYY-YY`, converts to `YYYY/YY`, defaults to `latest()`; `BadRequestException` on bad format
- `SeasonController` → `GET /seasons`
- Export `SeasonService` from `ChampionshipModule` (used by other modules in later steps)
- `@Index()` on `Championship.season` + migration (prod uses migrations)
- Specs: `list`, `latest`, `resolve` (valid, absent → latest, bad format → 400)

### Frontend
- `SeasonContext` + `useSeason()`:
  - fetches `GET /seasons` once
  - `season` = URL param (converted) or latest
  - `setSeason(s)` → updates `?season=` keeping path
  - helpers `toUrlSeason` / `fromUrlSeason`
- `SeasonSelector` dropdown in `Layout.tsx` header (hidden on `/admin`, static label if 1 season)
- `SeasonLink` (wraps `Link`, appends `?season=`) + `useSeasonNavigate`
- Wire provider in `App.tsx`/`main.tsx`
- Layout header links (`/`, `/about`) → `SeasonLink`

### Files
- `backend/src/entities/championship/season.service.ts` ✅ (new — `list`, `latest`, `resolve`; also checks YY = YYYY+1)
- `backend/src/entities/championship/season.service.spec.ts` ✅ (new — 11 tests)
- `backend/src/entities/championship/season.controller.ts` ✅ (new)
- `backend/src/entities/championship/championship.module.ts` ✅ (controller + export `SeasonService`)
- `backend/src/entities/championship/championship.entity.ts` ✅ (`@Index('IDX_championship_season')`)
- `backend/src/migrations/1797076800000-ChampionshipSeasonIndex.ts` ✅ (new, hand-written — Docker down; explicit index name matches entity)
- `backend/src/app.module.ts` ✅ (imports `ChampionshipModule` so `GET /seasons` is registered)
- `frontend/src/lib/season.ts` ✅ (new — `toUrlSeason`, `fromUrlSeason`, `withSeason`)
- `frontend/src/contexts/SeasonContext.tsx` ✅ (new — blocks render until `/seasons` loaded, like `ConfigProvider`)
- `frontend/src/contexts/useSeason.ts` ✅ (new — `useSeason` + `useSeasonNavigate`)
- `frontend/src/components/common/SeasonSelector.tsx` ✅ (new — native `<select>` ghost style: blue text + chevron, no border/ring, underline on hover+focus, options "Saison X", unknown URL season kept as option)
- `frontend/src/components/common/SeasonLink.tsx` ✅ (new)
- `frontend/src/components/Layout.tsx` ✅
- `frontend/src/App.tsx` ✅

## ✅ Step 2/5 — Club / Home filtered

### Backend
- `ClubService.findById(id, season)` → teams strip + ClubMenu W/L on season games only; teams without season games excluded
- `ClubService.findNews(id, teamId, category, season)` → season games only
- `ClubController` → `@Query('season')` resolved via `SeasonService`
- Remove unused `GET /teams?club` (`TeamController.findByClub` + `TeamService.findByClub`)
- Specs updated for season filter

### Frontend
- `Club.tsx`: send `season` on both fetches, refetch on change
- `EmptySeason` component (shared empty state) — shown when club has no season data
- `ClubMenu.tsx` links → `SeasonLink`

### Files
- `backend/src/entities/club/club.service.ts` ✅ (`findById`/`findNews` take `season`; null → empty; unscored season games count as "played" but skipped for W/L)
- `backend/src/entities/club/club.service.spec.ts` ✅ (+5 tests)
- `backend/src/entities/club/club.controller.ts` ✅ (`?season` via `SeasonService.resolve`)
- `backend/src/entities/club/club.module.ts` ✅ (imports `ChampionshipModule`)
- `backend/src/entities/team/team.service.ts` ✅ (removed `findByClub`)
- `backend/src/entities/team/team.controller.ts` ✅ (removed `findByClub`)
- `frontend/src/pages/Club.tsx` ✅ (season on both fetches; `ClubPage key={season}` resets category filter; `EmptySeason` when no teams)
- `frontend/src/components/common/EmptySeason.tsx` ✅ (new)
- `frontend/src/components/common/ClubMenu.tsx` ✅ (`SeasonLink`)

## ✅ Step 3/5 — Team page filtered

### Backend
- `TeamService.findOne(id, season)`: games, player totals, averages, championships on season only; remove internal latest-season detection; return `season` = resolved season
- `TeamController.findOne` → `?season`
- Specs updated

### Frontend
- `Team.tsx`: send `season`, refetch on change, `EmptySeason` when no games, links → `SeasonLink`
- Remove `seasonLabel` usage

### Files
- `backend/src/entities/team/team.service.ts` ✅ (`findOne(id, season)`: both queries filtered by `champ.season`; season null → no queries, empty data; latest-season reduce removed)
- `backend/src/entities/team/team.service.spec.ts` ✅ (2 season tests replace the latest-season ones)
- `backend/src/entities/team/team.controller.ts` ✅ (`?season` via `SeasonService`)
- `backend/src/entities/team/team.module.ts` ✅ (imports `ChampionshipModule`)
- `frontend/src/pages/Team.tsx` ✅ (season on fetch + refetch; `EmptySeason`; player links → `SeasonLink`; row click → `useSeasonNavigate`; `seasonLabel` removed)

## ✅ Step 4/5 — Player page filtered + hero pill removed

### Backend
- `PlayerService.findProfile/findStats/findGames/findNews(id, season)`; remove `detectSeason`
- `PlayerController` → `?season` on 4 endpoints
- `PlayerModule` imports `ChampionshipModule`
- Specs updated

### Frontend
- `Player.tsx`: send `season` on 4 fetches, refetch on change, `EmptySeason` when no rows
- `PlayerGamesTable`, `PlayerNewsSidebar`, `PlayerStatStrip` (min/max `<a href>`) links → `SeasonLink` / `useSeasonNavigate`
- `PageHero` breadcrumbs → `SeasonLink`
- `PageHero`: remove `seasonLabel` prop + pill

### Files
- `backend/src/entities/player/player.service.ts` ✅ (4 methods take `season`; `detectSeason` → `findSeasonRows` filtering in DB via `game.group.championship.season`; null → no query)
- `backend/src/entities/player/player.service.spec.ts` ✅ (latest-season tests → requested-season `where` asserts + null-season tests)
- `backend/src/entities/player/player.controller.ts` ✅ (`?season` on 4 GETs)
- `backend/src/entities/player/player.module.ts` ✅ (imports `ChampionshipModule`)
- `frontend/src/pages/Player.tsx` ✅ (season on 4 fetches + refetch; `EmptySeason` when 0 games; team links → `SeasonLink`)
- `frontend/src/components/player/PlayerGamesTable.tsx` ✅ (`useSeasonNavigate`)
- `frontend/src/components/player/PlayerNewsSidebar.tsx` ✅ (`SeasonLink`)
- `frontend/src/components/player/PlayerStatStrip.tsx` ✅ (min/max `<a href>` → `SeasonLink`, no full reload)
- `frontend/src/components/common/PageHero.tsx` ✅ (`seasonLabel` + pill removed; breadcrumbs → `SeasonLink`)

## ✅ Step 5/5 — Game page alignment + cleanup

### Frontend
- `Game.tsx`: after fetch, if URL season ≠ `game.season` → `setSeason(game.season)` (replace, no history entry)
- Season switch while on Game page → navigate Home (`useSeasonNavigate`)
- `Game.tsx`, `TeamSection.tsx`, `PlayerTable.tsx` links → `SeasonLink`
- `About.tsx`: short section on season selector

### Docs
- `documentation/database.uml`: `Championship.season` non-nullable + indexed

### Files
- `frontend/src/pages/Game.tsx` ✅ (effect aligns selector on `game.championship.season` with `replace`; breadcrumb + team links → `SeasonLink`)
- `frontend/src/components/game/TeamSection.tsx` ✅ (`SeasonLink`)
- `frontend/src/components/game/PlayerTable.tsx` ✅ (`SeasonLink`)
- `frontend/src/components/common/SeasonSelector.tsx` ✅ (game page switch → club page or `/`; done here instead of `SeasonContext.tsx`)
- `frontend/src/pages/About.tsx` ✅ ("Saisons" paragraph; breadcrumb → `SeasonLink`)
- `documentation/database.uml` ✅ (`season : String(9) {indexed}`)

### Verified (headless Chrome)
- `/club/2/games/7?season=2026-27` (2025/26 game) → URL + selector rewritten to 2025/26; all 28 internal links carry it
- `/games/7` (no param) → `?season=2025-26`
- switch on `/club/2/games/7` → `/club/2?season=2026-27`; on `/games/7` → `/?season=2026-27`; on team page → stays
