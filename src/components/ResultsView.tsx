import { useMemo, useState } from "react";
import type { AuditEvent, PitchPackSession } from "../api/types";
import { AskCard } from "./AskCard";
import { DeckPreview } from "./DeckPreview";
import { getAuditLog, getDeckUrl, submitFeedback } from "../api/client";
import { formatTimestamp } from "../lib/format";
import { ClipboardListIcon, DocumentIcon, DownloadIcon } from "./icons";

export function ResultsView({
  sessionId,
  session,
  onSessionUpdate,
}: {
  sessionId: string;
  session: PitchPackSession;
  onSessionUpdate?: (session: PitchPackSession) => void;
}) {
  const [keptSources, setKeptSources] = useState<Set<string>>(new Set());
  const [deckUrls, setDeckUrls] = useState<{ pptx: string | null; pdf: string | null }>({
    pptx: null,
    pdf: null,
  });
  const [auditEvents, setAuditEvents] = useState<AuditEvent[] | null>(null);
  const [outcome, setOutcome] = useState<"won" | "lost" | null>(null);
  const [feedbackSent, setFeedbackSent] = useState(false);

  const structured = session.result?.structured;

  const summary = useMemo(() => {
    if (!structured) return null;
    // Prefer the backend's per-run coverage breakdown; fall back to a local
    // count for sessions/fixtures from before that field existed.
    if (structured.coverage) {
      const c = structured.coverage;
      return { quickWins: c.quick_win, lowEffort: c.low_effort, highEffort: c.high_effort, gaps: c.gap, dropped: structured.total_dropped };
    }
    const quickWins = structured.asks.filter((a) => a.classification === "Quick Win").length;
    const lowEffort = structured.asks.filter((a) => a.classification === "Low Effort").length;
    const highEffort = structured.asks.filter((a) => a.classification === "High Effort").length;
    return { quickWins, lowEffort, highEffort, gaps: structured.total_gaps, dropped: structured.total_dropped };
  }, [structured]);

  // Easiest-to-win asks first — Quick Win, then Low Effort, then High Effort,
  // then GAP last (no verified evidence, least likely to win as-is). A
  // classification outside this closed set (future backend addition) sorts
  // after GAP rather than throwing.
  const CLASSIFICATION_ORDER = ["Quick Win", "Low Effort", "High Effort"];
  function classificationRank(classification: string): number {
    const i = CLASSIFICATION_ORDER.indexOf(classification);
    if (i !== -1) return i;
    return classification.startsWith("GAP") ? CLASSIFICATION_ORDER.length : CLASSIFICATION_ORDER.length + 1;
  }
  const sortedAsks = useMemo(() => {
    if (!structured) return [];
    return [...structured.asks].sort((a, b) => classificationRank(a.classification) - classificationRank(b.classification));
  }, [structured]);

  // Deterministic, UI-only summary of the already-extracted asks — not a
  // new LLM synthesis step, just the ask titles already present in `asks`.
  const overallRelevance = useMemo(() => {
    if (!structured) return null;
    const scores = structured.asks.flatMap((a) => a.verified_claims.map((c) => c.score)).filter((s): s is number => s != null);
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
  }, [structured]);

  function toggleKeep(source: string, client: string | null, kept: boolean) {
    const key = `${source}::${client ?? ""}`;
    setKeptSources((prev) => {
      const next = new Set(prev);
      if (kept) next.add(key);
      else next.delete(key);
      return next;
    });
  }

  async function handleDownloadDeck(format: "pptx" | "pdf") {
    const { url } = await getDeckUrl(sessionId, format);
    setDeckUrls((prev) => ({ ...prev, [format]: url }));
  }

  async function handleLoadAudit() {
    const { events } = await getAuditLog(sessionId);
    setAuditEvents(events);
  }

  async function handleSendFeedback() {
    const claims = Array.from(keptSources).map((key) => {
      const [source, client] = key.split("::");
      return { source, client: client || null, kept: true };
    });
    await submitFeedback(sessionId, { claims, result: outcome });
    setFeedbackSent(true);
  }

  if (session.status === "error") {
    return (
      <p className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        Run failed: {session.error}
      </p>
    );
  }

  if (session.status === "pending") {
    return <p className="text-sm text-slate-500">Still running…</p>;
  }

  return (
    <div className="space-y-6">
      {structured && (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <SectionHeader icon={<ClipboardListIcon className="h-4 w-4" />} title="Asks extracted from this RFP" />
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
              {sortedAsks.map((ask, i) => (
                <li key={i}>{ask.ask}</li>
              ))}
            </ul>
          </div>
          {overallRelevance != null && (
            <div className="flex min-w-[9rem] flex-col items-center justify-center rounded-xl bg-indigo-50 p-5 text-center shadow-card ring-1 ring-inset ring-indigo-100">
              <div className="text-3xl font-extrabold text-indigo-700">{overallRelevance}%</div>
              <div className="mt-1 text-xs font-medium text-indigo-600">Overall relevance</div>
            </div>
          )}
        </div>
      )}

      {summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <StatTile label="Quick Win" value={summary.quickWins} tone="emerald" />
          <StatTile label="Low Effort" value={summary.lowEffort} tone="sky" />
          <StatTile label="High Effort" value={summary.highEffort} tone="amber" />
          <StatTile label="Gaps" value={summary.gaps} tone="rose" />
          <StatTile label="Dropped (uncited)" value={summary.dropped} tone="slate" />
        </div>
      )}

      {!structured && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No structured ask/claim breakdown came back for this session — showing the raw agent
          summary instead. This is expected if the run errored before reaching
          <code className="mx-1 rounded bg-white/70 px-1 py-0.5 font-mono">submit_pitch_pack</code>
          / <code className="mx-1 rounded bg-white/70 px-1 py-0.5 font-mono">generate_report</code>.
          <pre className="mt-2 whitespace-pre-wrap rounded-md bg-white p-3 text-xs text-slate-700">
            {session.result?.summary ?? "(no summary returned)"}
          </pre>
        </div>
      )}

      {structured && (
        <div>
          <SectionHeader icon={<ClipboardListIcon className="h-4 w-4" />} title="Extracted asks" />
          <div className="mt-3 space-y-3">
            {sortedAsks.map((ask, i) => (
              <AskCard key={i} ask={ask} onToggleKeep={toggleKeep} keptSources={keptSources} />
            ))}
          </div>
        </div>
      )}

      {structured?.deck_narrative && (
        <DeckPreview
          sessionId={sessionId}
          narrative={structured.deck_narrative}
          onRevised={(updated) => onSessionUpdate?.(updated)}
        />
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
        <SectionHeader icon={<DocumentIcon className="h-4 w-4" />} title="Deliverables" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            onClick={() => handleDownloadDeck("pptx")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <DownloadIcon className="h-4 w-4" />
            Get PPT download link
          </button>
          {deckUrls.pptx && (
            <a
              href={deckUrls.pptx}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
            >
              Open generated .pptx
            </a>
          )}

          <button
            onClick={() => handleDownloadDeck("pdf")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <DownloadIcon className="h-4 w-4" />
            Get PDF download link
          </button>
          {deckUrls.pdf && (
            <a
              href={deckUrls.pdf}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
            >
              Open generated .pdf
            </a>
          )}

          <button
            onClick={handleLoadAudit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <ClipboardListIcon className="h-4 w-4" />
            Load audit log
          </button>
        </div>

        {auditEvents && (
          <ul className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            {auditEvents.map((ev, i) => (
              <li key={i} className="font-mono">
                <span className="text-slate-400">{formatTimestamp(ev.timestamp)}</span> — {ev.event} ({ev.role})
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
        <h4 className="text-sm font-semibold text-slate-900">Feedback (power-up loop)</h4>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Check "kept in deck" above on the claims that made it into the final deck, optionally
          record the outcome once the pitch resolves, then submit — this feeds the re-ranking
          signal for future similar RFPs.
        </p>
        <div className="mt-3 flex items-center gap-5">
          <label className="flex items-center gap-1.5 text-sm text-slate-700">
            <input
              type="radio"
              name="outcome"
              className="h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-400"
              checked={outcome === "won"}
              onChange={() => setOutcome("won")}
            />
            Won
          </label>
          <label className="flex items-center gap-1.5 text-sm text-slate-700">
            <input
              type="radio"
              name="outcome"
              className="h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-400"
              checked={outcome === "lost"}
              onChange={() => setOutcome("lost")}
            />
            Lost
          </label>
          <button
            onClick={handleSendFeedback}
            className="ml-auto rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            Submit feedback
          </button>
        </div>
        {feedbackSent && <p className="mt-2 text-xs font-medium text-emerald-600">Recorded.</p>}
      </div>
    </div>
  );
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">{icon}</span>
      {title}
    </div>
  );
}

function StatTile({ label, value, tone }: { label: string; value: number; tone: string }) {
  const toneMap: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    sky: "bg-sky-50 text-sky-700 ring-sky-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    rose: "bg-rose-50 text-rose-700 ring-rose-100",
    slate: "bg-slate-50 text-slate-700 ring-slate-200",
  };
  return (
    <div className={`rounded-xl p-4 text-center shadow-card ring-1 ring-inset ${toneMap[tone]}`}>
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="mt-0.5 text-xs font-medium">{label}</div>
    </div>
  );
}
