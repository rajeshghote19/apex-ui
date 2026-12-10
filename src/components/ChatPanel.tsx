import { useRef, useState } from "react";
import type { PitchPackResult, PitchPackSession } from "../api/types";
import { getPitchPack, sendMessage, submitPitchPack, uploadPitchPack } from "../api/client";
import { ChatBubbleIcon, SendIcon, UploadIcon } from "./icons";

interface ChatMessage {
  role: "user" | "assistant" | "error";
  text: string;
  structured?: PitchPackResult;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function summarizeStructured(structured: PitchPackResult): string {
  const c = structured.coverage;
  const breakdown = c
    ? `Quick Win ${c.quick_win} · Low Effort ${c.low_effort} · High Effort ${c.high_effort} · Gaps ${c.gap}`
    : `${structured.asks.length} asks, ${structured.total_gaps} gaps`;
  const askLines = structured.asks
    .map((a) => `• ${a.ask} — ${a.classification}`)
    .join("\n");
  return `Review complete (${breakdown}).\n${askLines}`;
}

/** Chat surface for the split-screen toggle in App.tsx — same underlying
 * capability as the document Upload tab (an RFP in, a reviewed pitch pack
 * out), but conversational: the first message starts a run exactly like
 * UploadForm does, and every message after that continues the same session
 * (POST /pitch-packs/{id}/messages) so follow-ups and "revise the deck"
 * requests share conversation history with the agent, per main.py. */
export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function pollUntilDone(id: string): Promise<PitchPackSession> {
    let result = await getPitchPack(id);
    while (result.status === "pending") {
      await sleep(3000);
      result = await getPitchPack(id);
    }
    return result;
  }

  function appendAssistantFromSession(session: PitchPackSession) {
    if (session.status === "error") {
      setMessages((m) => [...m, { role: "error", text: `Run failed: ${session.error ?? "unknown error"}` }]);
      return;
    }
    const structured = session.result?.structured;
    const text = structured
      ? summarizeStructured(structured)
      : session.result?.summary ?? "(no response)";
    setMessages((m) => [...m, { role: "assistant", text, structured }]);
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setBusy(true);
    try {
      const { session_id } = sessionId
        ? await sendMessage(sessionId, text)
        : await submitPitchPack(text);
      setSessionId(session_id);
      const session = await pollUntilDone(session_id);
      appendAssistantFromSession(session);
    } catch (err) {
      setMessages((m) => [...m, { role: "error", text: err instanceof Error ? err.message : String(err) }]);
    } finally {
      setBusy(false);
    }
  }

  async function handleUpload(file: File) {
    if (busy) return;
    setMessages((m) => [...m, { role: "user", text: `Uploaded ${file.name}` }]);
    setBusy(true);
    try {
      const { session_id } = await uploadPitchPack(file);
      setSessionId(session_id);
      const session = await pollUntilDone(session_id);
      appendAssistantFromSession(session);
    } catch (err) {
      setMessages((m) => [...m, { role: "error", text: err instanceof Error ? err.message : String(err) }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <ChatBubbleIcon className="h-4 w-4 text-indigo-600" />
        <span className="text-sm font-semibold text-slate-900">APEX Chat</span>
        {sessionId && <span className="ml-auto text-[11px] text-slate-400">session {sessionId.slice(0, 8)}</span>}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-200 p-4 text-xs text-slate-400">
            Paste RFP text, upload a .docx, or (once a pack exists) ask for changes — e.g.
            "revise the deck to drop the measurement slide."
          </p>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={
              msg.role === "user"
                ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-600 px-3.5 py-2 text-sm text-white"
                : msg.role === "error"
                  ? "max-w-[85%] rounded-2xl rounded-bl-sm border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm text-rose-700"
                  : "max-w-[85%] rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-800"
            }
          >
            <pre className="whitespace-pre-wrap break-words font-sans">{msg.text}</pre>
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
            Running…
          </div>
        )}
      </div>

      <div className="flex items-end gap-2 border-t border-slate-200 p-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".docx,.txt"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleUpload(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy}
          title="Upload an RFP document"
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-slate-300 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
        >
          <UploadIcon className="h-4 w-4" />
        </button>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          rows={1}
          placeholder="Paste RFP text or ask a question…"
          className="flex-1 resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
          disabled={busy}
        />
        <button
          onClick={handleSend}
          disabled={busy || !input.trim()}
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
        >
          <SendIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
