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

export function ProgressIndicator({ stage, stageDetail }: { stage?: string; stageDetail?: string }) {
  const activeIndex = stepIndexForStage(stage);

  return (
    <div>
      <div className="flex items-center">
        {STEPS.map((step, i) => (
          <div key={step.key} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1.5">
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
              <span className={`text-[11px] font-medium ${i <= activeIndex ? "text-slate-700" : "text-slate-400"}`}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`mx-1 h-0.5 flex-1 ${i < activeIndex ? "bg-indigo-600" : "bg-slate-200"}`} />
            )}
          </div>
        ))}
      </div>
      {stageDetail && <p className="mt-3 truncate text-xs text-slate-500">{stageDetail}</p>}
    </div>
  );
}
