import { useCallback, useRef, useState } from "react";
import { postStream } from "../api/client";
import type { PortfolioProject } from "../api/types";

export interface Msg {
  id: number;
  role: "user" | "assistant" | "error";
  text: string;
  projects?: PortfolioProject[];
}

export function useChat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const sessionId = useRef<string | null>(null);
  const lastText = useRef("");
  const busy = useRef(false);
  const nextId = useRef(1);

  const send = useCallback(async (raw: string, isRetry = false) => {
    const text = raw.trim();
    if (!text || busy.current) return;

    busy.current = true;
    setLoading(true);
    lastText.current = text;
    const assistantId = nextId.current++;
    const userId = isRetry ? null : nextId.current++;

    setMessages((current) => [
      ...current.filter((message) => message.role !== "error"),
      ...(userId === null ? [] : [{ id: userId, role: "user" as const, text }]),
      { id: assistantId, role: "assistant" as const, text: "" }
    ]);

    try {
      await postStream("/chat", {
        session_id: sessionId.current,
        message: text
      }, (event) => {
        if (event.type === "session" && event.session_id) {
          sessionId.current = event.session_id;
        }
        if (event.type === "projects" && event.projects) {
          setMessages((current) => current.map((message) =>
            message.id === assistantId ? { ...message, projects: event.projects } : message
          ));
        }
        if (event.type === "token" && event.content) {
          setMessages((current) => current.map((message) =>
            message.id === assistantId ? { ...message, text: message.text + event.content } : message
          ));
        }
      });
    } catch (error) {
      setMessages((current) => [
        ...current.filter((message) => message.id !== assistantId),
        {
          id: nextId.current++,
          role: "error",
          text: error instanceof Error ? error.message : "Unknown error"
        }
      ]);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, []);

  const retry = useCallback(() => {
    if (lastText.current) void send(lastText.current, true);
  }, [send]);

  return { messages, loading, send, retry };
}
