import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Msg } from "../hooks/useChat";
import { Button } from "./ui";

export function MessageBubble({ m, onRetry, disabled }: { m: Msg; onRetry: () => void; disabled: boolean }) {
  if (m.role === "error")
    return (
      <div className="rise flex justify-start"><div role="alert" className="max-w-[85%] rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
        {m.text}<button onClick={onRetry} disabled={disabled} className="ml-3 underline underline-offset-2 disabled:opacity-50">Retry</button></div></div>
    );
  const user = m.role === "user";
  return (
    <div className={`rise flex ${user ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${user ? "bg-indigo-500 text-white" : "border border-white/10 bg-white/[0.04]"}`}>
        {user ? m.text : <div className="space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"><ReactMarkdown>{m.text}</ReactMarkdown></div>}
      </div>
    </div>
  );
}
export function TypingIndicator() {
  return <div className="flex justify-start" aria-label="AskMeAI is typing"><div className="flex gap-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4">
    {[0, 1, 2].map((i) => <span key={i} className="dot h-1.5 w-1.5 rounded-full bg-slate-300" style={{ animationDelay: `${i * 0.2}s` }} />)}</div></div>;
}
export function SuggestedQuestions({ items, onPick, disabled }: { items: string[]; onPick: (q: string) => void; disabled: boolean }) {
  return <div className="flex flex-wrap gap-2">{items.map((q) => (
    <button key={q} disabled={disabled} onClick={() => onPick(q)} className="rounded-full border border-white/15 px-3.5 py-2 text-left text-sm text-slate-300 transition hover:border-indigo-400/60 hover:bg-indigo-400/10 disabled:opacity-50">{q}</button>))}</div>;
}
export function ChatInput({ onSend, loading }: { onSend: (t: string) => void; loading: boolean }) {
  const [v, setV] = useState("");
  const submit = () => { if (!v.trim() || loading) return; onSend(v); setV(""); };
  return (
    <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2 focus-within:border-indigo-400/60">
      <textarea value={v} rows={1} onChange={(e) => setV(e.target.value)} aria-label="Message"
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
        placeholder="Ask about Arkapravo's skills, projects, experience…" className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-500" />
      <Button onClick={submit} disabled={loading || !v.trim()} className="!py-2.5">{loading ? "Sending…" : "Send"}</Button>
    </div>
  );
}
export function useAutoScroll(dep: unknown[]) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, dep); // eslint-disable-line react-hooks/exhaustive-deps
  return end;
}
