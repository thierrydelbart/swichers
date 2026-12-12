# Sonnet 5.5 Extraction

## Goal
Evaluate moving score sheet extraction from `claude-sonnet-4-6` to `claude-sonnet-5-5`. Switch only if accuracy ≥ current.

## Context
- Call site: `backend/src/services/score-sheet/score-sheet.service.ts` → `callClaude()`
- Price: 4.6 = $3/$15 per MTok, 5.5 = $2/$10 (−33%)
- 4.6 not deprecated → no urgency
- Breaking change: 5.5 thinks by default → `response.content[0]` may be a `thinking` block → current code returns `''` → "invalid JSON"
- 5.5 rejects `thinking: {type: "disabled"}` (400); thinking off = `{type: "between_tools"}` (effort ≤ high)
- New `stop_reason: "refusal"` possible (unlikely on stats)

## Decisions
- Compare on `examples/` sheets (6 valid + `resume_bad.jpg`)
- Ground truth = current 4.6 output, manually reviewed
- Metric: field-by-field diff of JSON (scores, players, stats, officers, warnings)
- Also track: output tokens, latency, cost per sheet
- Budget: ~20 API calls → 6 valid sheets × 3 runs (4.6, 5.5 low, 5.5 medium) = 18 + `resume_bad.jpg` on 5.5 low only = 19
- Model id stays hardcoded (no env var for now)

---

## Step 1/2 — Comparison script

- Create `backend/scripts/compare-models.ts`
  - Reuses `SYSTEM_PROMPT` + PDF→JPEG conversion logic
  - Runs each example through both models (5.5 at `low` + `medium` effort)
  - Extracts the `text` block (not `content[0]`)
  - Writes outputs to `backend/scripts/out/<model>/<file>.json` (gitignored)
  - Prints diff summary + usage/cost table
- Manual review of diffs → go/no-go

### Files
- `backend/scripts/compare-models.ts` (new)
- `.gitignore` (add `backend/scripts/out/`)

## Step 2/2 — Switch model (only if go)

- `callClaude()`:
  - model → `claude-sonnet-5-5`
  - pick text block via `content.find(b => b.type === 'text')`
  - set `output_config.effort` per step 1 result
  - handle `stop_reason === 'refusal'` → `BadGatewayException`
- Update spec mocks in `score-sheet.service.spec.ts`

### Files
- `backend/src/services/score-sheet/score-sheet.service.ts`
- `backend/src/services/score-sheet/score-sheet.service.spec.ts`
