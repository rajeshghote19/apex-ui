import { useEffect, useState } from "react";
import type { AuditEvent, SessionSummary } from "../api/types";
import { getAuditLog, getSessions } from "../api/client";
import { formatTimestamp } from "../lib/format";
import { ClipboardListIcon, ChevronDownIcon } from "./icons";

export function AuditLogView() {
  const [sessions, setSessions] = useState<SessionSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [events, setEvents] = useState<Record<string, AuditEvent[]>>({});

  useEffect(() => {
    getSessions()
      .then((res) => setSessions(res.sessions))
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, []);

  async function toggleExpand(sessionId: string) {
    if (expanded === sessionId) {
      setExpanded(null);
      return;
    }
    setExpanded(sessionId);
    if (!events[sessionId]) {
      const { events: fetched } = await getAuditLog(sessionId);
      setEvents((prev) => ({ ...prev, [sessionId]: fetched }));
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
      <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <ClipboardListIcon className="h-4 w-4 text-indigo-600" />
        Audit Log
      </div>
      <p className="mt-0.5 text-sm text-slate-500">Every prior run, most recent first.</p>

      {error && (
        <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>
      )}

      {!error && sessions === null && <p className="mt-4 text-sm text-slate-500">Loading…</p>}

      {sessions && sessions.length === 0 && (
        <p className="mt-4 text-sm text-slate-500">No runs recorded yet.</p>
      )}

      {sessions && sessions.length > 0 && (
        <ul className="mt-4 divide-y divide-slate-100">
          {sessions.map((s) => (
            <li key={s.session_id} className="py-3">
              <button
                onClick={() => toggleExpand(s.session_id)}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <div>
                  <div className="font-mono text-sm text-slate-800">{s.session_id}</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Started {formatTimestamp(s.started_at)} · {s.event_count} event
                    {s.event_count !== 1 ? "s" : ""} · last {formatTimestamp(s.last_event)}
                  </div>
                </div>
                <ChevronDownIcon
                  className={`h-4 w-4 flex-shrink-0 text-slate-400 transition-transform ${
                    expanded === s.session_id ? "rotate-180" : ""
                  }`}
                />
              </button>
              {expanded === s.session_id && (
                <ul className="mt-2 space-y-1 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                  {(events[s.session_id] ?? []).map((ev, i) => (
                    <li key={i} className="font-mono">
                      <span className="text-slate-400">{formatTimestamp(ev.timestamp)}</span> — {ev.event} (
                      {ev.role})
                    </li>
                  ))}
                  {!events[s.session_id] && <li className="text-slate-400">Loading…</li>}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
