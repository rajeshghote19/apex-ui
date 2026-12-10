# APEX UI (scaffold)

This will be the frontend for **APEX (Agentic Pitch & Evidence eXtractor)** — the bid-manager-facing UI for uploading an RFP and reviewing/downloading the generated pitch starter pack. No implementation yet; this repo currently holds just the intended shape.

The backend lives in a separate sibling repo, [`apex-backend`](../apex-backend), which exposes a REST API (`agent/app/apex/api.py`) this UI will call. See that repo's [docs/plan.md](../apex-backend/docs/plan.md) Phase 5 for the full endpoint contract:

- `POST /pitch-packs` — submit an RFP (`rfp_text`, `role`) → `{session_id}`.
- `GET /pitch-packs/{session_id}` — poll status/result.
- `GET /pitch-packs/{session_id}/deck` — presigned S3 URL for the generated `.pptx`.
- `GET /pitch-packs/{session_id}/logs` — audit log for that session.
- `POST /pitch-packs/{session_id}/feedback` — mark kept/dropped claims and win/loss outcome.

## Intended shape (not yet built)

- An RFP upload form (paste text or upload `.docx`) + role selector.
- A results view: extracted asks, Quick Win / Low Effort / High Effort / GAP classification per ask, cited evidence per claim.
- A deck download link (from the presigned S3 URL).
- A simple feedback UI: mark which claims were kept/dropped, record win/loss once the pitch resolves.

## Framework

Not decided yet. A good fit given the backend's shape: a simple React/Next.js app, or an even simpler Streamlit app for a first pass (consistent with the workshop's own UI patterns — see the backend repo's workshop-level `CLAUDE.md`).
