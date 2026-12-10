import { useState } from "react";
import type { VerifiedAsk } from "../api/types";
import { ClassificationBadge } from "./ClassificationBadge";
import { ChevronDownIcon, LinkIcon } from "./icons";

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
  const isGap = ask.classification.startsWith("GAP");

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
        <ul className="mt-3 space-y-2">
          {ask.verified_claims.map((claim, i) => {
            const key = `${claim.source}::${claim.client ?? ""}`;
            return (
              <li key={i} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm">
                <p className="text-slate-800">{claim.statement}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                  <a
                    href={claim.source}
                    className="inline-flex items-center gap-1 font-mono text-indigo-600 underline-offset-2 hover:text-indigo-800 hover:underline"
                    title={claim.source}
                  >
                    <LinkIcon />
                    {sourceLabel(claim.source)}
                  </a>
                  {claim.client && <span className="text-slate-400">·</span>}
                  {claim.client && <span>{claim.client}</span>}
                  {claim.score != null && (
                    <span className="rounded-full bg-white px-2 py-0.5 font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
                      relevance {claim.score}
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
              </li>
            );
          })}
        </ul>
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
