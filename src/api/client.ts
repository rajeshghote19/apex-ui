import type {
  AuditLogResponse,
  DeckUrlResponse,
  FeedbackRequest,
  PitchPackSession,
  SessionListResponse,
  SubmitPitchPackResponse,
} from "./types";
import {
  MOCK_AUDIT_LOG,
  MOCK_DECK_URL,
  MOCK_PITCH_PACK,
  MOCK_SESSION_ID,
  MOCK_SESSIONS,
} from "../mocks/fixtures";

// VITE_USE_MOCKS=true runs the full UI with no backend at all — set it to
// false (and optionally VITE_API_BASE_URL) once apex-backend's api.py is
// reachable. Default to mocks so this app runs standalone.
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== "false";
// Defaults to this page's own origin + /app/8080, matching the workshop's
// $WORKSHOP_URL/app/<port>/ proxy convention (so the built app works
// without a baked-in env var when served through that proxy). Override with
// VITE_API_BASE_URL for local dev against a bare `uvicorn` on another host.
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? `${window.location.origin}/app/8080`;

// Single bid-manager role, no UI role selector — this is auth.py's own
// no-key-provided default, so simply omitting the X-Apex-Api-Key header
// reaches that role. Kept as a constant (rather than threaded through
// component state) only in case a future deployment still wants a fixed key.
const API_KEY: string | undefined = import.meta.env.VITE_API_KEY;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request<T>(path: string, init: RequestInit & { apiKey?: string } = {}): Promise<T> {
  const { apiKey, ...rest } = init;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (apiKey) headers["X-Apex-Api-Key"] = apiKey;
  // cache: "no-store" matters specifically for the polling GET
  // (getPitchPack): the browser repeats the exact same URL every 3s with no
  // Cache-Control response header from api.py, and heuristic HTTP caching
  // can serve the first "pending" response back forever without a real
  // network request — this was indistinguishable from the run hanging.
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    cache: "no-store",
    headers: { ...headers, ...rest.headers },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${body}`);
  }
  return res.json();
}

export async function submitPitchPack(rfpText: string): Promise<SubmitPitchPackResponse> {
  if (USE_MOCKS) {
    await sleep(600);
    return { session_id: MOCK_SESSION_ID };
  }
  return request<SubmitPitchPackResponse>("/pitch-packs", {
    method: "POST",
    body: JSON.stringify({ rfp_text: rfpText }),
    apiKey: API_KEY,
  });
}

export async function uploadPitchPack(file: File): Promise<SubmitPitchPackResponse> {
  if (USE_MOCKS) {
    await sleep(600);
    return { session_id: MOCK_SESSION_ID };
  }
  const formData = new FormData();
  formData.append("file", file);
  // No explicit Content-Type: the browser sets the multipart boundary
  // itself — setting it manually here would break the upload.
  const headers: Record<string, string> = {};
  if (API_KEY) headers["X-Apex-Api-Key"] = API_KEY;
  const res = await fetch(`${API_BASE}/pitch-packs/upload`, {
    method: "POST",
    body: formData,
    cache: "no-store",
    headers,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${body}`);
  }
  return res.json();
}

export async function getPitchPack(sessionId: string, apiKey?: string): Promise<PitchPackSession> {
  if (USE_MOCKS) {
    await sleep(300);
    return {
      status: "done",
      result: {
        summary: "Mock run — see the structured asks below for the full breakdown.",
        structured: MOCK_PITCH_PACK,
      },
    };
  }
  // Must be called with the same apiKey that created the session — api.py's
  // ownership check 404s a session_id fetched with a different/missing key.
  return request<PitchPackSession>(`/pitch-packs/${sessionId}`, { apiKey });
}

// Continues an existing session with a free-form chat message — used by both
// the chat tab's follow-up Q&A and "revise the deck" prompts after a pack was
// already generated. Same pending/poll contract as submitPitchPack/
// uploadPitchPack: call getPitchPack(sessionId) afterward until status is no
// longer "pending".
export async function sendMessage(sessionId: string, text: string): Promise<SubmitPitchPackResponse> {
  if (USE_MOCKS) {
    await sleep(400);
    return { session_id: sessionId };
  }
  return request<SubmitPitchPackResponse>(`/pitch-packs/${sessionId}/messages`, {
    method: "POST",
    body: JSON.stringify({ text }),
    apiKey: API_KEY,
  });
}

export async function getSessions(): Promise<SessionListResponse> {
  if (USE_MOCKS) {
    await sleep(200);
    return { sessions: MOCK_SESSIONS };
  }
  return request<SessionListResponse>("/pitch-packs");
}

export async function getDeckUrl(
  sessionId: string,
  format: "pptx" | "pdf" = "pptx",
  apiKey?: string,
): Promise<DeckUrlResponse> {
  if (USE_MOCKS) {
    await sleep(200);
    return { url: MOCK_DECK_URL };
  }
  return request<DeckUrlResponse>(`/pitch-packs/${sessionId}/deck?format=${format}`, { apiKey });
}

export async function getAuditLog(sessionId: string, apiKey?: string): Promise<AuditLogResponse> {
  if (USE_MOCKS) {
    await sleep(200);
    return { events: MOCK_AUDIT_LOG };
  }
  return request<AuditLogResponse>(`/pitch-packs/${sessionId}/logs`, { apiKey });
}

export async function submitFeedback(
  sessionId: string,
  feedback: FeedbackRequest,
  apiKey?: string,
): Promise<unknown> {
  if (USE_MOCKS) {
    await sleep(200);
    return { recorded_claims: feedback.claims.length, result: feedback.result };
  }
  return request(`/pitch-packs/${sessionId}/feedback`, {
    method: "POST",
    body: JSON.stringify(feedback),
    apiKey,
  });
}

export const isMockMode = USE_MOCKS;
export const apiBaseUrl = API_BASE;
export const defaultApiKey = API_KEY;
