// Mirrors apex-backend's gate.py verify_and_score() output shape and
// api.py's endpoint responses. See apex-backend/docs/plan.md Phase 5/7 and
// agent/app/apex/gate.py — this file is the contract, kept in sync by hand
// until the backend exposes an OpenAPI schema.

export type Role = "bid_manager" | "standard_associate" | "executive_cleared";

export type Classification =
  | "Quick Win"
  | "Low Effort"
  | "High Effort"
  | "GAP — no verified evidence; route to future-scope/market-research";

export interface VerifiedClaim {
  source: string;
  client: string | null;
  statement: string;
  score: number | null; // 0-100 KB relevance score
}

export interface DroppedClaim {
  source: string;
  client: string | null;
  statement: string;
}

export interface VerifiedAsk {
  ask: string;
  verified_claims: VerifiedClaim[];
  dropped_uncited_claims: DroppedClaim[];
  classification: Classification;
}

export interface PitchPackResult {
  asks: VerifiedAsk[];
  total_gaps: number;
  total_dropped: number;
  deck_path?: string;
  deck_s3_key?: string | null;
}

export type SessionStatus = "pending" | "done" | "error";

// What GET /pitch-packs/{id} returns. `result.structured` is present once
// api.py has captured the submit_pitch_pack/generate_pptx_deck tool results
// for this session; it's still optional here because a run that errors
// before calling those tools (or an older backend) won't have it — the UI
// falls back to rendering `result.summary` as plain text in that case.
export interface PitchPackSession {
  status: SessionStatus;
  result: {
    summary?: string;
    structured?: PitchPackResult;
  } | null;
  error?: string;
}

// role is resolved server-side from the X-Apex-Api-Key header, not sent in
// the request body — see client.ts's submitPitchPack.
export interface SubmitPitchPackRequest {
  rfp_text: string;
}

export interface SubmitPitchPackResponse {
  session_id: string;
}

export interface DeckUrlResponse {
  url: string;
}

export interface AuditEvent {
  event: string;
  session_id: string;
  role: string;
  timestamp: string;
  [key: string]: unknown;
}

export interface AuditLogResponse {
  events: AuditEvent[];
}

export interface FeedbackClaim {
  source: string;
  client: string | null;
  kept: boolean;
}

export interface FeedbackRequest {
  claims: FeedbackClaim[];
  result: "won" | "lost" | null;
}
