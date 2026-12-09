
import {
  ChatInput,
  MessageBubble,
  SuggestedQuestions,
  TypingIndicator,
  useAutoScroll,
} from "../components/Chat";

import { suggestedQuestions } from "../config/profile";
import { useChat } from "../hooks/useChat";

export default function ChatPage() {
  const { messages, loading, send, retry } = useChat();
  const end = useAutoScroll([messages, loading]);

  return (
    <main className="mx-auto flex h-[calc(100dvh-4rem)] max-w-3xl flex-col px-4">
      <div className="flex-1 space-y-4 overflow-y-auto py-6">

        {/* Welcome message */}
        <div className="rise rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm leading-relaxed">
          <p>
            👋 Hi, I'm <b>AskMeAI</b>, the AI portfolio assistant for
            Arkapravo Roy. Ask me about his education, technical skills,
            projects or internship experience. I answer from his resume only.
          </p>
        </div>

        {/* Render cold-start information */}
        <div className="rounded-xl border border-blue-400/20 bg-blue-400/[0.05] px-4 py-3">
          <div className="flex items-start gap-2">
            <span className="text-blue-400">ⓘ</span>
            <div className="text-sm leading-relaxed text-slate-400">
              <p className="font-medium text-slate-300">
                A quick heads-up
              </p>
              <p className="mt-1">
                AskMeAI's backend is hosted on Render's free tier.
                If the server has been inactive, its first response may
                take a little longer while it wakes up. Subsequent
                responses should be faster.
              </p>
            </div>
          </div>
        </div>

        {messages.length === 0 && (
          <SuggestedQuestions
            items={suggestedQuestions}
            onPick={send}
            disabled={loading}
          />
        )}

        {messages.map((m) => (
          <MessageBubble
            key={m.id}
            m={m}
            onRetry={retry}
            disabled={loading}
          />
        ))}

        {loading && <TypingIndicator />}

        <div ref={end} />
      </div>

      <div className="pb-4">
        <ChatInput onSend={send} loading={loading} />
      </div>
    </main>
  );
}
