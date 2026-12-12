# Season selector — Step 1/5: foundation + header selector

## Context
Plan `documentation/plans/season-selector.md`. Season lives on `Championship.season` (`"2025/26"`). Goal of this step: season list endpoint, URL-driven season state, header selector, season-preserving links. Pages not filtered yet (steps 2–5).

## Prompt

### Backend
- `backend/src/entities/championship/season.service.ts` — `SeasonService` (injects `Repository<Championship>`):
  - `list()`: `SELECT DISTINCT c.season ... ORDER BY season DESC` via query builder `getRawMany`, map to `string[]`
  - `latest()`: first of `list()` or `null`
  - `resolve(param?)`: empty → `latest()`; must match `/^(\d{4})-(\d{2})$/` AND `(YYYY+1) % 100 === YY`, else `BadRequestException("Invalid season ..., expected YYYY-YY")`; returns `YYYY/YY`
- `season.controller.ts` — `@Controller('seasons')`, `@Get()` → `list()`
- `championship.module.ts` — add controller, provide + export `SeasonService`
- `app.module.ts` — import `ChampionshipModule` (otherwise only imported transitively)
- `championship.entity.ts` — `@Index('IDX_championship_season')` on `season` (explicit name so sync + migration match)
- `migrations/1797076800000-ChampionshipSeasonIndex.ts` — hand-written (Docker down): `CREATE INDEX "IDX_championship_season" ON "championship" ("season")`, down drops it
- `season.service.spec.ts` — 11 tests: list order/query, latest, latest null, resolve conversion, absent/empty → latest, `2099-00` rollover, rejects `2025/26`, `2025-27`, `25-26`, `abc`, `2025-2026`

### Frontend
- `lib/season.ts`: `toUrlSeason` (`/`→`-`), `fromUrlSeason` (validates `\d{4}-\d{2}`, else `null`), `withSeason(to, season)` (sets `season` query param, preserves existing query)
- `contexts/SeasonContext.tsx`: `SeasonProvider` fetches `/seasons` once (failure → `[]`), renders nothing until loaded (like `ConfigProvider`); `season` = URL param or latest; `setSeason(s, { replace? })` updates `?season=` via `setSearchParams`
- `contexts/useSeason.ts`: `useSeason()` + `useSeasonNavigate()` (wraps `navigate` with `withSeason`)
- `components/common/SeasonLink.tsx`: `Link` wrapper, `to: string`, appends season
- `components/common/SeasonSelector.tsx`:
  - 1 season → static muted "Saison X"
  - else native `<select aria-label="Saison">`, options "Saison X"; unknown-but-valid URL season prepended as option
  - ghost style (chosen among bordered / pill / ghost compared live): `appearance-none`, transparent, no border, no outline/ring, semibold 13px blue `#0055A4` (dark `#63a9f6`), lucide `ChevronDown` absolutely positioned, underline on hover + focus
- `Layout.tsx`: selector right of header next to Admin, hidden on `/admin*`; logo + footer About → `SeasonLink`; Admin link stays plain `Link`
- `App.tsx`: wrap in `SeasonProvider` (inside `AuthProvider`, router already in `main.tsx`)
