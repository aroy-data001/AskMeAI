import { useCallback, useRef, useState } from "react";
import { sendChat } from "../api/endpoints";

export interface Msg { id: number; role: "user" | "assistant" | "error"; text: string }

export function useChat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  // Session ID: null on the first request, then the backend's ID is reused for every later message.
  // A ref so it is always current inside async callbacks and never regenerated per message.
  const sessionId = useRef<string | null>(null);
  const lastText = useRef("");
  const busy = useRef(false);
  const nextId = useRef(1);

  const send = useCallback(async (raw: string, isRetry = false) => {
    const text = raw.trim();
    if (!text || busy.current) return;
    busy.current = true; setLoading(true); lastText.current = text;
    setMessages((m) => [...m.filter((x) => x.role !== "error"), ...(isRetry ? [] : [{ id: nextId.current++, role: "user" as const, text }])]);
    try {
      const res = await sendChat({ session_id: sessionId.current, message: text });
      sessionId.current = res.session_id;
      setMessages((m) => [...m, { id: nextId.current++, role: "assistant", text: res.message }]);
    } catch (e) {
      setMessages((m) => [...m, { id: nextId.current++, role: "error", text: e instanceof Error ? e.message : "Unknown error" }]);
    } finally { busy.current = false; setLoading(false); }
  }, []);

  const retry = useCallback(() => send(lastText.current, true), [send]);
  return { messages, loading, send, retry };
}
