import { useState } from "react";
import type { VerifiedAsk } from "../api/types";
import { ClassificationBadge } from "./ClassificationBadge";
import { ChevronDownIcon, LinkIcon } from "./icons";

const VISIBLE_CLAIMS = 5;

function sourceLabel(source: string) {
  const parts = source.split("/");
  return parts[parts.length - 1] || source;
}

export function AskCard({
  ask,
  onToggleKeep,
  keptSources,
}: {
  ask: VerifiedAsk;
  onToggleKeep: (source: string, client: string | null, kept: boolean) => void;
  keptSources: Set<string>;
}) {
  const [showDropped, setShowDropped] = useState(false);
  const [showAllClaims, setShowAllClaims] = useState(false);
  const [openCitations, setOpenCitations] = useState<Set<string>>(new Set());
  const isGap = ask.classification.startsWith("GAP");

  function toggleCitation(key: string) {
    setOpenCitations((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  // Highest relevance first — never mutate the prop.
  const sortedClaims = [...ask.verified_claims].sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  const visibleClaims = showAllClaims ? sortedClaims : sortedClaims.slice(0, VISIBLE_CLAIMS);
  const hasMoreClaims = sortedClaims.length > VISIBLE_CLAIMS;

  const webIntelMatches = ask.web_intel_matches ?? [];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold leading-snug text-slate-900">{ask.ask}</h3>
        <ClassificationBadge classification={ask.classification} />
      </div>

      {isGap ? (
        <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          No verified evidence in the approved library for this ask. Route to future-scope /
          market-research instead of presenting it as prior work.
        </p>
      ) : (
        <>
          <ul className="mt-3 space-y-2">
            {visibleClaims.map((claim, i) => {
              const key = `${claim.source}::${claim.client ?? ""}`;
              const citationOpen = openCitations.has(key);
              return (
                <li key={i} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm">
                  <p className="text-slate-800">{claim.statement}</p>
                  <button
                    type="button"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700"
                    onClick={() => toggleCitation(key)}
                  >
                    <ChevronDownIcon className={`h-3 w-3 transition-transform ${citationOpen ? "rotate-180" : ""}`} />
                    {citationOpen ? "Hide citation" : "Show citation"}
                  </button>
                  {citationOpen && (
                    <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                      <a
                        href={claim.source_url ?? claim.source}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-indigo-600 underline-offset-2 hover:text-indigo-800 hover:underline"
                        title={claim.source}
                      >
                        <LinkIcon />
                        {sourceLabel(claim.source)}
                      </a>
                      {claim.client && <span className="text-slate-400">·</span>}
                      {claim.client && <span>{claim.client}</span>}
                      {claim.score != null && (
                        <span
                          className="rounded-full bg-white px-2 py-0.5 font-medium text-slate-600 ring-1 ring-inset ring-slate-200"
                          title={claim.reasoning ? claim.reasoning.slice(0, 200) : undefined}
                        >
                          relevance {claim.score}%
                        </span>
                      )}
                      <label className="ml-auto flex items-center gap-1.5 text-slate-600">
                        <input
                          type="checkbox"
                          className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
                          checked={keptSources.has(key)}
                          onChange={(e) => onToggleKeep(claim.source, claim.client, e.target.checked)}
                        />
                        kept in deck
                      </label>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {hasMoreClaims && (
            <button
              className="mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-800"
              onClick={() => setShowAllClaims((v) => !v)}
            >
              {showAllClaims ? `Show top ${VISIBLE_CLAIMS}` : `Show all ${sortedClaims.length} claims`}
            </button>
          )}
        </>
      )}

      {webIntelMatches.length > 0 && (
        <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-sky-800">
          <p className="font-semibold">
            Related work found externally (not in our library — for reference only)
          </p>
          <ul className="mt-1.5 space-y-1.5">
            {webIntelMatches.map((match, i) => (
              <li key={i}>
                {match.url ? (
                  <a
                    href={match.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-sky-700 underline underline-offset-2 hover:text-sky-900"
                  >
                    {match.title ?? match.url}
                  </a>
                ) : (
                  <span className="font-medium">{match.title ?? match.source ?? "Untitled reference"}</span>
                )}
                {match.snippet && <span className="ml-1.5 text-sky-700/80">— {match.snippet}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {ask.dropped_uncited_claims.length > 0 && (
        <div className="mt-3">
          <button
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700"
            onClick={() => setShowDropped((v) => !v)}
          >
            <ChevronDownIcon className={`h-3.5 w-3.5 transition-transform ${showDropped ? "rotate-180" : ""}`} />
            {showDropped ? "Hide" : "Show"} {ask.dropped_uncited_claims.length} dropped uncited claim
            {ask.dropped_uncited_claims.length > 1 ? "s" : ""}
          </button>
          {showDropped && (
            <ul className="mt-2 space-y-1.5">
              {ask.dropped_uncited_claims.map((claim, i) => (
                <li key={i} className="rounded-lg border border-dashed border-slate-300 p-2.5 text-xs text-slate-500">
                  <span className="line-through">{claim.statement}</span>
                  <span className="ml-2 font-mono">{sourceLabel(claim.source)}</span>
                  <span className="ml-2 italic">— no matching tool result this session; excluded from the pack</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
