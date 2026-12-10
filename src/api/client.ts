import type {
  AuditLogResponse,
  DeckUrlResponse,
  FeedbackRequest,
  PitchPackSession,
  Role,
  SubmitPitchPackResponse,
} from "./types";
import {
  MOCK_AUDIT_LOG,
  MOCK_DECK_URL,
  MOCK_PITCH_PACK,
  MOCK_SESSION_ID,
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

// Maps the UI's role selector to the API key apex-backend's auth.py expects
// for that role — must match whatever APEX_API_KEYS the uvicorn process was
// started with. "bid_manager" has no key here: it's auth.py's own
// no-key-provided default, so omitting the header reaches the same role.
const API_KEYS: Partial<Record<Role, string>> = {
  standard_associate: import.meta.env.VITE_API_KEY_STANDARD_ASSOCIATE,
  executive_cleared: import.meta.env.VITE_API_KEY_EXECUTIVE_CLEARED,
};

export function apiKeyForRole(role: Role): string | undefined {
  return API_KEYS[role];
}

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

export async function submitPitchPack(rfpText: string, role: Role): Promise<SubmitPitchPackResponse> {
  if (USE_MOCKS) {
    await sleep(600);
    return { session_id: MOCK_SESSION_ID };
  }
  // role is never sent in the body — api.py resolves it server-side from
  // the API key header (see auth.py); the body only carries rfp_text.
  return request<SubmitPitchPackResponse>("/pitch-packs", {
    method: "POST",
    body: JSON.stringify({ rfp_text: rfpText }),
    apiKey: apiKeyForRole(role),
  });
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

export async function getDeckUrl(sessionId: string, apiKey?: string): Promise<DeckUrlResponse> {
  if (USE_MOCKS) {
    await sleep(200);
    return { url: MOCK_DECK_URL };
  }
  return request<DeckUrlResponse>(`/pitch-packs/${sessionId}/deck`, { apiKey });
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
