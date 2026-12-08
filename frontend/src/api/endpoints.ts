import { post } from "./client";
import type { ChatRequest, ChatResponse, JDMatchResponse } from "./types";
export const sendChat = (req: ChatRequest) => post<ChatResponse>("/chat", req);
export const matchJob = (job_description: string) => post<JDMatchResponse>("/match", { job_description });
