import { useState } from "react";
import type { DeckNarrative } from "../api/types";
import { getPitchPack, sendMessage } from "../api/client";
import { PresentationIcon, SendIcon } from "./icons";

function Slide({ title, body }: { title: string; body: string[] }) {
  return (
    <div className="min-w-[220px] flex-shrink-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600">{title}</div>
      <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
        {body.length === 0 ? (
          <li className="text-slate-400">(empty)</li>
        ) : (
          body.map((line, i) => <li key={i} className="line-clamp-3">{line}</li>)
        )}
      </ul>
    </div>
  );
}

function narrativeToSlides(narrative: DeckNarrative) {
  const slides: { title: string; body: string[] }[] = [
    { title: "Problem Statement", body: [narrative.problem_statement] },
    { title: "Capabilities", body: narrative.capabilities },
    { title: "Stakeholders", body: narrative.stakeholders },
    { title: "Our Approach", body: [narrative.approach] },
    { title: "USP", body: [narrative.usp] },
    { title: "Enablement", body: [narrative.enablement] },
  ];
  for (const pp of narrative.proof_points) {
    slides.push({
      title: `Where We've Done It: ${pp.ask}`,
      body: pp.evidence.length
        ? pp.evidence.map((ev) => `${ev.statement} — [${ev.client ?? ev.source}]`)
        : ["GAP: no verified evidence — proposed as future scope."],
    });
  }
  return slides;
}

/** Deck preview (slide-by-slide, text-only — matching PRD.md's "functional
 * deck generation is in scope; design polish is not") plus a prompt box that
 * asks the agent to revise the deck via its existing `generate_pptx_deck`
 * re-call path (main.py's system prompt) and re-polls until the new version
 * lands in `deck_history`. */
export function DeckPreview({
  sessionId,
  narrative,
  versionCount,
  onRevised,
}: {
  sessionId: string;
  narrative: DeckNarrative;
  versionCount: number;
  onRevised: (session: Awaited<ReturnType<typeof getPitchPack>>) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [revising, setRevising] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function handleRevise() {
    if (!prompt.trim()) return;
    setRevising(true);
    setError(null);
    try {
      await sendMessage(sessionId, `Please revise the generated deck: ${prompt.trim()}`);
      let result = await getPitchPack(sessionId);
      while (result.status === "pending") {
        await sleep(2000);
        result = await getPitchPack(sessionId);
      }
      onRevised(result);
      setPrompt("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRevising(false);
    }
  }

  const slides = narrativeToSlides(narrative);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">
            <PresentationIcon className="h-4 w-4" />
          </span>
          Deck preview
        </div>
        <span className="text-xs font-medium text-slate-400">
          Version {versionCount} of {versionCount}
        </span>
      </div>

      <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
        {slides.map((s, i) => (
          <Slide key={i} title={s.title} body={s.body} />
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !revising) handleRevise();
          }}
          placeholder='Ask for a change, e.g. "drop the measurement slide and shorten the USP"'
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
          disabled={revising}
        />
        <button
          onClick={handleRevise}
          disabled={revising || !prompt.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
        >
          <SendIcon className="h-4 w-4" />
          {revising ? "Revising…" : "Revise"}
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
      <p className="mt-2 text-xs text-slate-400">
        Revisions can only reorder, drop, or reword already-verified claims — never add a new,
        uncited one.
      </p>
    </div>
  );
}
