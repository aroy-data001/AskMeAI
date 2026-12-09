
const BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

function friendly(status: number): string {
  if (status === 429) return "The AI service is busy right now (free-tier rate limit). Please wait a moment and try again.";
  if (status === 502 || status === 503) return "The AI service is temporarily unavailable. Please try again shortly.";
  if (status === 422) return "That input wasn't accepted. Please check it and try again.";
  return "Something went wrong on the server. Please try again.";
}

// Keep this function for normal JSON endpoints such as /match.
export async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;

  try {
    res = await fetch(BASE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  } catch {
    throw new ApiError(
      0,
      "Can't reach the AskMeAI server. It may be offline or waking up. Please try again in a moment."
    );
  }

  if (!res.ok) throw new ApiError(res.status, friendly(res.status));

  return (await res.json()) as T;
}

export interface StreamEvent {
  type: "session" | "token" | "done" | "error";
  session_id?: string;
  content?: string;
  message?: string;
}

// Read NDJSON events from the streaming /chat endpoint.
export async function postStream(
  path: string,
  body: unknown,
  onEvent: (event: StreamEvent) => void
): Promise<void> {
  let res: Response;

  try {
    res = await fetch(BASE + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  } catch {
    throw new ApiError(
      0,
      "Can't reach the AskMeAI server. It may be offline or waking up. Please try again in a moment."
    );
  }

  if (!res.ok) {
    throw new ApiError(res.status, friendly(res.status));
  }

  if (!res.body) {
    throw new ApiError(0, "Streaming is not supported by this response.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let completed = false;

  const processLine = (line: string) => {
    if (!line.trim()) return;

    let event: StreamEvent;

    try {
      event = JSON.parse(line) as StreamEvent;
    } catch {
      throw new ApiError(0, "Received an invalid response from the server.");
    }

    if (event.type === "error") {
      throw new ApiError(502, event.message || "AI response generation failed.");
    }

    if (event.type === "done") {
      completed = true;
    }

    onEvent(event);
  };

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        processLine(line);
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processLine(buffer);
    }

    if (!completed) {
      throw new ApiError(0, "The response stream ended unexpectedly. Please try again.");
    }
  } finally {
    reader.releaseLock();
  }
}
