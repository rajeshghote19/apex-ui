import type { Classification } from "../api/types";

const STYLES: Record<string, string> = {
  "Quick Win": "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "Low Effort": "bg-sky-50 text-sky-700 ring-sky-200",
  "High Effort": "bg-amber-50 text-amber-700 ring-amber-200",
};

const DOT: Record<string, string> = {
  "Quick Win": "bg-emerald-500",
  "Low Effort": "bg-sky-500",
  "High Effort": "bg-amber-500",
};

export function ClassificationBadge({ classification }: { classification: Classification }) {
  const isGap = classification.startsWith("GAP");
  const style = isGap ? "bg-rose-50 text-rose-700 ring-rose-200" : STYLES[classification] ?? "bg-slate-100 text-slate-700 ring-slate-200";
  const dot = isGap ? "bg-rose-500" : DOT[classification] ?? "bg-slate-400";
  const label = isGap ? "GAP" : classification;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
