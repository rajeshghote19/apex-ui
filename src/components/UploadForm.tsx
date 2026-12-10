import { useState } from "react";
import { UploadIcon } from "./icons";

const ACCEPTED_EXTENSIONS = ".pdf,.docx,.doc,.pptx,.ppt,.html,.htm,.txt,.md";

export function UploadForm({
  onSubmit,
  submitting,
}: {
  onSubmit: (input: { rfpText: string } | { file: File }) => void;
  submitting: boolean;
}) {
  const [rfpText, setRfpText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFile(f: File) {
    setFile(f);
  }

  const canSubmit = !submitting && (rfpText.trim() || file);

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (file) onSubmit({ file });
        else if (rfpText.trim()) onSubmit({ rfpText });
      }}
    >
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
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
            dragOver ? "border-indigo-400 bg-indigo-50" : "border-slate-300 bg-slate-50 hover:bg-slate-100"
          }`}
        >
          <UploadIcon className="h-6 w-6 text-slate-400" />
          <span className="text-sm font-medium text-slate-600">
            {file ? file.name : "Drop a document here, or click to browse"}
          </span>
          <span className="text-xs text-slate-400">
            PDF, Word, PowerPoint, or HTML — or just paste text below instead
          </span>
          <input
            type="file"
            accept={ACCEPTED_EXTENSIONS}
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          {file && (
            <button
              type="button"
              className="mt-1 text-xs font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setFile(null);
              }}
            >
              Remove file, use pasted text instead
            </button>
          )}
        </label>

        <textarea
          className="mt-3 block w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm font-mono leading-relaxed shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-400"
          rows={9}
          placeholder="…or paste the RFP text directly here"
          value={rfpText}
          disabled={!!file}
          onChange={(e) => setRfpText(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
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
