# Season selector — plan

## Context
Season lives only on `Championship.season` (`"2025/26"`, Aug 1 → Jul 31). Team/Club/Player are season-agnostic; team + player pages each auto-detect latest season internally; no endpoint takes a season filter. Goal: global season selector, all public pages filtered, never mix seasons. Decisions reached via `deep-dive`, plan via `plannify`. Plan only — no code.

## Prompt
Create `documentation/plans/season-selector.md`, a 5-step plan.

Decisions:
- carrier: `?season=2025-26` query param + `SeasonContext`; URL `2025-26` ↔ DB `2025/26`
- no param → latest season with data
- selector: header dropdown only (`Layout.tsx`), hidden on `/admin`, static label if 1 season; `PageHero` season pill removed
- entity with no data in season → page kept + empty state
- Game page aligns selector to game's own season
- lists show only entities with ≥1 game in season; stats on season games only
- Admin unfiltered
- `<SeasonLink>` + `useSeasonNavigate` propagate param; switching stays on page, except Game page → Home
- API: new `GET /seasons`; optional `?season` on clubs, club news, team, player ×4 (absent → latest, bad format → 400, unknown → empty); `GET /games/:id` unchanged; remove unused `GET /teams?club`
- index `Championship.season` + migration

Steps:
1. Foundation — `SeasonService` (list/latest/resolve) + `SeasonController` in championship module, season index + migration, `SeasonContext`, `SeasonSelector`, `SeasonLink`
2. Club/Home filtered + `EmptySeason` component + remove `GET /teams?club`
3. Team page filtered, internal season detection removed
4. Player page filtered, `detectSeason` removed, `PageHero` pill removed
5. Game page alignment + remaining links + About + UML (`season` non-nullable, indexed)

Each step lists files created/modified.
