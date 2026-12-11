import { Fragment } from "react";
import type { StageLogEntry } from "../api/types";

// Maps the backend's raw stage event names (main.py's _record_progress) to
// a fixed checkpoint list. Ask/claim counts aren't known up front, so this
// highlights the furthest-reached checkpoint rather than a precise percentage.
const STEPS = [
  { key: "invoke", label: "Invoking" },
  { key: "evidence_gather", label: "Gathering evidence" },
  { key: "pitch_pack", label: "Verifying & scoring" },
  { key: "grounding", label: "Checking grounding" },
  { key: "deck_generation", label: "Generating deck" },
] as const;

function stepIndexForStage(stage?: string): number {
  if (!stage) return 0;
  if (stage.startsWith("invoke")) return 0;
  if (stage.startsWith("evidence_gather")) return 1;
  if (stage.startsWith("pitch_pack")) return 2;
  if (stage.startsWith("grounding")) return 3;
  if (stage.startsWith("deck_generation")) return 4;
  return 0;
}

export function ProgressIndicator({
  stage,
  stageDetail,
  stageLog,
}: {
  stage?: string;
  stageDetail?: string;
  stageLog?: StageLogEntry[];
}) {
  const activeIndex = stepIndexForStage(stage);
  // Circle columns are "auto" width (sized to the circle itself); line
  // columns are "1fr" (share remaining space). Two full rows of cells are
  // laid out against this same column template (circles+lines, then
  // labels+gaps) so each label's column exactly matches its circle's
  // column, regardless of label text length — that's what keeps the
  // connector line centered on the circles instead of the whole step block.
  const columns = STEPS.map((_, i) => (i < STEPS.length - 1 ? "auto 1fr" : "auto")).join(" ");

  return (
    <div>
      <div className="grid items-center justify-items-center" style={{ gridTemplateColumns: columns }}>
        {STEPS.map((step, i) => (
          <Fragment key={step.key}>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                i < activeIndex
                  ? "bg-indigo-600 text-white"
                  : i === activeIndex
                  ? "border-2 border-indigo-600 bg-white text-indigo-600"
                  : "border border-slate-200 bg-slate-50 text-slate-400"
              }`}
            >
              {i < activeIndex ? "✓" : i + 1}
            </span>
            {i < STEPS.length - 1 && (
              <div className={`mx-1 h-0.5 ${i < activeIndex ? "bg-indigo-600" : "bg-slate-200"}`} />
            )}
          </Fragment>
        ))}
        {STEPS.map((step, i) => (
          <Fragment key={`${step.key}-label`}>
            <span
              className={`mt-1.5 block whitespace-nowrap text-center text-[11px] font-medium ${
                i <= activeIndex ? "text-slate-700" : "text-slate-400"
              }`}
            >
              {step.label}
            </span>
            {i < STEPS.length - 1 && <span />}
          </Fragment>
        ))}
      </div>
      {stageLog && stageLog.length > 0 ? (
        // Shows every recent line, not just the latest — once concurrent work
        // (e.g. check_grounding_batch) is running, several lines can land in
        // quick succession, and a single overwritten line would hide that.
        <ul className="mt-3 max-h-32 space-y-0.5 overflow-y-auto rounded-md bg-slate-50 p-2 font-mono text-[11px] leading-tight text-slate-500">
          {stageLog.slice(-20).map((entry, i) => (
            <li key={i} className="truncate">
              {entry.detail || entry.stage}
            </li>
          ))}
        </ul>
      ) : (
        stageDetail && <p className="mt-3 truncate text-xs text-slate-500">{stageDetail}</p>
      )}
    </div>
  );
}
