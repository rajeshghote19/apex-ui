# APEX UI

Bid-manager-facing frontend for **APEX (Agentic Pitch & Evidence eXtractor)**. Upload an RFP,
get back a sourced pitch starter pack: extracted asks, Quick Win / Low Effort / High Effort / GAP
classification per ask, every claim's evidence citation, a deck download link, and a feedback
loop for marking kept/dropped claims and win/loss outcome.

Backend lives in the sibling repo [`apex-backend`](../apex-backend); contract: see
[`docs/plan.md` Phase 5](../apex-backend/docs/plan.md) and `agent/app/apex/api.py`.

## Status

Runs standalone against mock fixtures by default, or against the real `api.py` backend. Swap to
the real API by copying `.env.example` to `.env.local`, setting `VITE_USE_MOCKS=false`, and
setting `VITE_API_KEY_STANDARD_ASSOCIATE`/`VITE_API_KEY_EXECUTIVE_CLEARED` to match whatever
`APEX_API_KEYS` the backend's `uvicorn api:app` process was started with (see
`apex-backend/agent/app/apex/auth.py`). `VITE_API_BASE_URL` is optional — it defaults to this
page's own origin + `/app/8080`, matching the workshop's `$WORKSHOP_URL/app/<port>/` proxy
convention, so no env var is needed when both are served through that proxy.

## Run it

**Local-only (hot reload, no proxy):**
```bash
npm install
npm run dev   # binds 127.0.0.1:8510, open directly, not through $WORKSHOP_URL
```

**To view via the public workshop URL** (`$WORKSHOP_URL/app/8510/`):
```bash
npm run demo  # builds a static bundle, then serves dist/ with python3's http.server
```
This box's nginx config only exposes `/private-app/` for ports 8501/8502 (hardcoded); every other
port, including 8510, must go through `/app/8510/` — and that route strips the `/app/8510/`
prefix before forwarding to the local server. `vite dev`'s dev-server routing enforces a
base-prefixed path, which breaks once the proxy strips it (blank page, assets 404 against the
Code Editor's own server instead). `npm run demo` works around that by building a static bundle
with `/app/8510/` baked into every asset URL (so the *browser's* requests are correctly prefixed)
and serving `dist/` with a dumb static file server that has no base-matching logic of its own —
it just serves whatever path it's given, which is exactly what the proxy forwards after stripping.
Re-run `npm run demo` after each change to pick it up (no hot reload in this mode).

## Structure

```
src/
├── api/
│   ├── types.ts      TS types mirroring apex-backend's REST contract + gate.py's output shape
│   └── client.ts      fetch wrapper; VITE_USE_MOCKS toggles fixtures vs real backend calls
├── mocks/fixtures.ts  realistic mock pitch-pack response (shaped like the Request-for-Proposal-1
│                      test run described in apex-backend/docs/plan.md Phase 7)
├── components/
│   ├── UploadForm.tsx         RFP paste/file input + role selector (RBAC tiers)
│   ├── AskCard.tsx            one extracted ask: classification badge, cited claims, dropped claims
│   ├── ClassificationBadge.tsx
│   └── ResultsView.tsx        summary tiles, ask cards, deck link, audit log, feedback form
└── App.tsx            submit → poll → render
```

## Backend contract (previously a gap — now fixed on both sides)

`GET /pitch-packs/{session_id}` now returns `result.structured` — `gate.py`'s
`verify_and_score()` output (`asks[].classification`, `verified_claims`,
`dropped_uncited_claims`, `total_gaps`) plus `generate_pptx_deck`'s `deck_path`/`deck_s3_key`.
`main.py` records both tool results per `session_id` (bounded LRU, same pattern as its agent
cache) as they're computed, rather than `api.py` trying to parse them back out of the streamed
text-delta events; `api.py` reads that record via `main.get_structured_result(session_id)` after
the stream finishes. `result.structured` can still be absent if a run errors before reaching
`submit_pitch_pack` — `ResultsView` falls back to rendering `result.summary` as plain text in
that case, same as before.

Auth: every real-backend call now sends `X-Apex-Api-Key` (resolved from the role selector via
`apiKeyForRole()` in `client.ts`), matching `auth.py`'s header-based role resolution added to the
backend. The same key used to create a session must be reused for every later call on it
(deck/logs/feedback) — `App.tsx` resolves it once per submission and threads it through
`ResultsView` rather than re-reading the role selector, which may have since changed.

## Design notes

- **Mock-first**: ships with fixture data on by default (`VITE_USE_MOCKS` defaults to true), so
  this repo is a working demo with zero backend dependency — useful for the hackathon demo/pitch
  deck screenshots even if the live integration isn't finished in time.
- **RBAC role selector** exposes the three real role strings from `apex-backend/agent/app/apex/rbac.py`
  (`bid_manager`, `standard_associate`, `executive_cleared`) rather than inventing role names.
- **Never-invent guarantee surfaced in the UI, not just the backend**: GAP asks render a distinct
  red state explaining why (no evidence, route to future-scope), and dropped-uncited claims are
  shown struck-through with an explicit reason, instead of being silently hidden — keeping the
  PRD's "state the gap" requirement visible to the end user, not just enforced server-side.
- **Feedback loop UI** (kept/dropped checkboxes + won/lost) matches the `POST
  .../feedback` contract exactly (`FeedbackClaim[]` + optional `result`), ready for Phase 4's
  re-ranking loop once wired to the live backend.
- **Async submission with polling**: `POST /pitch-packs` returns `session_id` immediately; the
  agent run happens in a backend-side task. `App.tsx` polls `GET /pitch-packs/{id}` every 3s
  until `status` leaves `"pending"`. Needed because a real run (4 specialist agents + Guardrails
  + deck render) regularly takes well over a minute — longer than this workshop's CloudFront
  proxy holds a client connection open, which silently killed the old synchronous call mid-run.

## Not yet built

- `.docx` upload currently requires pasting text (or a `.txt`/`.md` file) — `.docx` text
  extraction happens server-side today; wiring a real file upload needs `POST /pitch-packs` to
  accept multipart instead of `{rfp_text}` JSON, or client-side `.docx` parsing.
- Capability-coverage-by-sector/geography view (PRD section "Additional Requirements") — no
  corresponding backend endpoint yet to build against.
