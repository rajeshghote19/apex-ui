import { useState } from "react";
import type { PitchPackSession } from "./api/types";
import { apiBaseUrl, getPitchPack, isMockMode, submitPitchPack, uploadPitchPack } from "./api/client";
import { UploadForm } from "./components/UploadForm";
import { ResultsView } from "./components/ResultsView";
import { AuditLogView } from "./components/AuditLogView";
import { ProgressIndicator } from "./components/ProgressIndicator";
import { ChatPanel } from "./components/ChatPanel";
import { ChatBubbleIcon, ShieldCheckIcon, SparklesIcon } from "./components/icons";

type View = "invoke" | "review" | "audit";

export default function App() {
  const [view, setView] = useState<View>("invoke");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [session, setSession] = useState<PitchPackSession | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stage, setStage] = useState<{ stage?: string; detail?: string } | null>(null);
  // Split-screen toggle: document workflow stays on the left at all times;
  // toggling this adds the chat panel as a fixed-width right pane rather than
  // replacing the document view with a separate "chat page".
  const [chatOpen, setChatOpen] = useState(false);

  function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function handleSubmit(input: { rfpText: string } | { file: File }) {
    setSubmitting(true);
    setErrorMsg(null);
    setSession(null);
    setStage(null);
    try {
      const { session_id } = "file" in input ? await uploadPitchPack(input.file) : await submitPitchPack(input.rfpText);
      setSessionId(session_id);
      // POST /pitch-packs(/upload) returns immediately — the agent run happens
      // in a background task on the backend. Poll until it's no longer
      // pending (mocks resolve to "done" on the first check, so this is a
      // no-op extra round trip in mock mode, not a behavior change there).
      let result = await getPitchPack(session_id);
      while (result.status === "pending") {
        setStage({ stage: result.stage, detail: result.stage_detail });
        await sleep(3000);
        result = await getPitchPack(session_id);
      }
      setSession(result);
      setView("review");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }

  const navItems: { key: View; label: string }[] = [
    { key: "invoke", label: "Starter Pack" },
    { key: "review", label: "Review" },
    { key: "audit", label: "Audit Log" },
  ];

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-800 text-sm font-bold text-white shadow-sm">
              AX
            </div>
            <div>
              <div className="text-sm font-bold leading-tight text-slate-900">APEX</div>
              <div className="text-[11px] leading-tight text-slate-400">Agentic Pitch &amp; Evidence eXtractor</div>
            </div>
          </div>
          <div className="hidden items-center gap-6 text-sm font-medium sm:flex">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setView(item.key)}
                className={
                  view === item.key
                    ? "text-slate-900"
                    : "text-slate-400 transition-colors hover:text-slate-600"
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setChatOpen((v) => !v)}
              className={
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors " +
                (chatOpen
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-300 text-slate-600 hover:bg-slate-50")
              }
            >
              <ChatBubbleIcon className="h-3.5 w-3.5" />
              Chat
            </button>
            <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Dentsu Bid Desk
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
      <div className={chatOpen ? "min-w-0 flex-1" : "w-full"}>
      <header className="border-b border-slate-200/70 bg-gradient-to-r from-indigo-950 via-indigo-900 to-violet-900">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <SparklesIcon className="h-4 w-4" />
            RFP to pitch starter pack, sourced end to end
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Turn an unseen RFP into an evidence-backed starter pack
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-indigo-200">
            Every claim about past work or expertise links to an approved source. Where the
            library has no evidence, the pack states the gap instead of inventing one.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-xs text-indigo-200/90">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheckIcon className="h-4 w-4 text-emerald-400" /> RBAC-filtered before retrieval
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheckIcon className="h-4 w-4 text-emerald-400" /> Deterministic citation gate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheckIcon className="h-4 w-4 text-emerald-400" /> Gaps stated, never fabricated
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {isMockMode ? (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-medium text-indigo-700">
            <span className="flex h-1.5 w-1.5 rounded-full bg-indigo-500" />
            Mock mode — rendering fixture data, no backend call is made. Set{" "}
            <code className="rounded bg-white/70 px-1 py-0.5 font-mono">VITE_USE_MOCKS=false</code>{" "}
            in <code className="rounded bg-white/70 px-1 py-0.5 font-mono">.env.local</code> to hit
            apex-backend's real API.
          </div>
        ) : (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700">
            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Connected — calls hit the real agent at <code className="rounded bg-white/70 px-1 py-0.5 font-mono">{apiBaseUrl}</code>.
            A real run dispatches 4 specialist agents, Guardrails checks, and deck rendering —
            expect this to take well over a minute, not the instant mock response.
          </div>
        )}

        {view === "invoke" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-slate-900">Submit an RFP</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Upload a document, or paste the RFP text directly — either works.
            </p>
            <div className="mt-5">
              <UploadForm onSubmit={handleSubmit} submitting={submitting} />
            </div>

            {errorMsg && (
              <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {errorMsg}
              </p>
            )}

            {submitting && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-card">
                {isMockMode ? (
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <span className="h-4 w-4 flex-shrink-0 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                    Running against fixture data…
                  </div>
                ) : (
                  <ProgressIndicator stage={stage?.stage} stageDetail={stage?.detail} />
                )}
              </div>
            )}
          </div>
        )}

        {view === "review" && (
          <>
            {!sessionId || !session ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-card">
                No run yet — submit an RFP from the Starter Pack tab first.
              </p>
            ) : (
              <ResultsView sessionId={sessionId} session={session} onSessionUpdate={setSession} />
            )}
          </>
        )}

        {view === "audit" && <AuditLogView />}
      </main>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-center text-xs text-slate-400">
        APEX internal prototype · evidence-grounded, never-invent guarantee enforced by a
        deterministic verification gate, not prompting alone.
      </footer>
      </div>

      {chatOpen && (
        <div className="sticky top-[57px] h-[calc(100vh-57px)] w-[380px] flex-shrink-0 border-l border-slate-200 bg-white shadow-xl">
          <ChatPanel />
        </div>
      )}
      </div>
    </div>
  );
}
