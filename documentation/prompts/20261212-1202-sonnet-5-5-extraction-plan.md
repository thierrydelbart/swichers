# Sonnet 5.5 extraction — plan

## Context
Score sheet extraction (`backend/src/services/score-sheet/score-sheet.service.ts` → `callClaude()`) uses `claude-sonnet-4-6`. Sonnet 5.5 is ~33% cheaper ($2/$10 vs $3/$15 per MTok) and newer, but 4.6 isn't deprecated and 5.5 has breaking changes. Decision: evaluate before switching. Plan only — implementation deferred.

## Prompt
Create `documentation/plans/sonnet-5-5-extraction.md`, a 2-step plan to evaluate and possibly migrate extraction to `claude-sonnet-5-5`.

Context section:
- call site, pricing, 4.6 not deprecated
- breaking change: 5.5 thinks by default → `response.content[0]` may be a `thinking` block → current code yields `''` → "invalid JSON"
- `thinking: {type: "disabled"}` returns 400 on 5.5; use `{type: "between_tools"}` (effort ≤ high) to turn it off
- new `stop_reason: "refusal"`

Decisions:
- compare on `examples/` sheets; ground truth = reviewed 4.6 output
- field-by-field JSON diff + tokens/latency/cost
- budget ~20 calls: 6 valid sheets × 3 runs (4.6, 5.5 low, 5.5 medium) + `resume_bad.jpg` on 5.5 low = 19
- model id stays hardcoded (no env var)

Step 1/2 — `backend/scripts/compare-models.ts`: reuse `SYSTEM_PROMPT` + PDF→JPEG, run both models, read the `text` block, write outputs to gitignored `backend/scripts/out/`, print diff + cost table; manual go/no-go.

Step 2/2 (only if go) — in `callClaude()`: switch model, `content.find(b => b.type === 'text')`, set `output_config.effort`, handle refusal → `BadGatewayException`; update spec mocks.
