// Single place for base URL + error handling. Components never call fetch directly.
const BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function friendly(status: number): string {
  if (status === 429) return "The AI service is busy right now (free-tier rate limit). Please wait a moment and try again.";
  if (status === 502 || status === 503) return "The AI service is temporarily unavailable. Please try again shortly.";
  if (status === 422) return "That input wasn't accepted. Please check it and try again.";
  return "Something went wrong on the server. Please try again.";
}

export async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "Can't reach the AskMeAI server. It may be offline or waking up. Please try again in a moment.");
  }
  if (!res.ok) throw new ApiError(res.status, friendly(res.status));
  return (await res.json()) as T;
}
