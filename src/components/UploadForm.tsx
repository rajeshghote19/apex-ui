import { useState } from "react";
import type { Role } from "../api/types";
import { ShieldCheckIcon, UploadIcon } from "./icons";

const ROLES: { value: Role; label: string }[] = [
  { value: "bid_manager", label: "Bid Manager (standard access)" },
  { value: "standard_associate", label: "Standard Associate" },
  { value: "executive_cleared", label: "Executive (cleared — can see restricted clients)" },
];

export function UploadForm({
  onSubmit,
  submitting,
}: {
  onSubmit: (rfpText: string, role: Role) => void;
  submitting: boolean;
}) {
  const [rfpText, setRfpText] = useState("");
  const [role, setRole] = useState<Role>("bid_manager");
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  async function handleFile(file: File) {
    setFileName(file.name);
    if (file.name.endsWith(".txt") || file.name.endsWith(".md")) {
      setRfpText(await file.text());
    } else {
      // .docx text extraction happens server-side today (python-docx in
      // apex-backend). For a pasted-text-only frontend demo, prompt the
      // user to paste instead of parsing .docx in the browser.
      setRfpText("");
    }
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (rfpText.trim()) onSubmit(rfpText, role);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
        <div>
          <label className="block text-sm font-semibold text-slate-700">Requesting role</label>
          <select
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-500">
            <ShieldCheckIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
            Resolved against RBAC tiers before retrieval — restricted-client case studies never
            surface for a role that isn't cleared for them.
          </p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700">RFP document</label>
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
            dragOver ? "border-indigo-400 bg-indigo-50" : "border-slate-300 bg-slate-50 hover:bg-slate-100"
          }`}
        >
          <UploadIcon className="h-6 w-6 text-slate-400" />
          <span className="text-sm font-medium text-slate-600">
            {fileName ? fileName : "Drop a .txt/.md file here, or click to browse"}
          </span>
          <span className="text-xs text-slate-400">.docx parsing happens server-side — paste text below for this demo</span>
          <input
            type="file"
            accept=".docx,.txt,.md"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </label>

        <textarea
          className="mt-3 block w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm font-mono leading-relaxed shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          rows={9}
          placeholder="…or paste the RFP text directly here"
          value={rfpText}
          onChange={(e) => setRfpText(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={submitting || !rfpText.trim()}
        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {submitting ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Building starter pack…
          </>
        ) : (
          "Generate pitch starter pack"
        )}
      </button>
    </form>
  );
}
