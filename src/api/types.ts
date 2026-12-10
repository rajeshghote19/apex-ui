// Mirrors apex-backend's gate.py verify_and_score() output shape and
// api.py's endpoint responses. See apex-backend/docs/plan.md Phase 5/7 and
// agent/app/apex/gate.py — this file is the contract, kept in sync by hand
// until the backend exposes an OpenAPI schema.

export type Classification =
  | "Quick Win"
  | "Low Effort"
  | "High Effort"
  | "GAP — no verified evidence; route to future-scope/market-research";

export interface VerifiedClaim {
  source: string;
  source_url?: string; // presigned HTTPS URL for `source`'s s3:// object — prefer this for links
  client: string | null;
  statement: string;
  score: number | null; // 0-100 KB relevance score
  reasoning?: string | null; // orchestrator-authored one-liner, shown as a hover tooltip — never gate-verified
}

export interface DroppedClaim {
  source: string;
  source_url?: string;
  client: string | null;
  statement: string;
}

export interface WebIntelMatch {
  title?: string;
  snippet?: string;
  source?: string;
  url?: string;
  [key: string]: unknown;
}

export interface VerifiedAsk {
  ask: string;
  verified_claims: VerifiedClaim[];
  dropped_uncited_claims: DroppedClaim[];
  classification: Classification;
  web_intel_matches?: WebIntelMatch[]; // external reference-only results, never cited evidence
}

export interface CapabilityCoverage {
  quick_win: number;
  low_effort: number;
  high_effort: number;
  gap: number;
  total: number;
}

export interface DeckProofPointEvidence {
  source: string;
  client: string | null;
  statement: string;
  [key: string]: unknown;
}

export interface DeckProofPoint {
  ask: string;
  classification: string;
  evidence: DeckProofPointEvidence[];
}

// Structured slide content behind the rendered .pptx — lets the UI preview
// the deck in-app rather than only offering a download link. Mirrors the
// args generate_pptx_deck (main.py) was called with for this version.
export interface DeckNarrative {
  problem_statement: string;
  capabilities: string[];
  stakeholders: string[];
  approach: string;
  usp: string;
  enablement: string;
  proof_points: DeckProofPoint[];
}

export interface DeckHistoryEntry {
  deck_path: string;
  deck_s3_key: string | null;
  generated_at: number; // epoch seconds
  narrative: DeckNarrative;
}

export interface PitchPackResult {
  asks: VerifiedAsk[];
  total_gaps: number;
  total_dropped: number;
  coverage?: CapabilityCoverage;
  deck_path?: string;
  deck_s3_key?: string | null;
  // Present once generate_pptx_deck has run at least once this session.
  // deck_narrative is always the latest version; deck_history carries every
  // version generated so far (including ones produced by a later "revise the
  // deck" chat prompt), oldest first.
  deck_narrative?: DeckNarrative;
  deck_history?: DeckHistoryEntry[];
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
  // Only present while status is "pending" — the run's current stage, from
  // main.py's _record_progress (e.g. "evidence_gather_started").
  stage?: string;
  stage_detail?: string;
}

// No role is sent in the request body — single bid-manager role, resolved
// server-side by default when no X-Apex-Api-Key header is sent at all.
export interface SubmitPitchPackRequest {
  rfp_text: string;
}

export interface SessionSummary {
  session_id: string;
  started_at: number; // epoch seconds
  last_event: number; // epoch seconds
  event_count: number;
}

export interface SessionListResponse {
  sessions: SessionSummary[];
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
  timestamp: number | string; // epoch seconds from the real backend; ISO string in mock fixtures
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
