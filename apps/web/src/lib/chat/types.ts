/**
 * Frontend mirror of the API's SSE event contract (apps/api/app/services/chat.py).
 * Assistant answers are part-lists so citation chips render inline exactly
 * where the model cited a source mid-stream.
 */

export interface RetrievedChunkMeta {
  cite_id: string;
  title: string;
  score: number;
}

export interface ChatMeta {
  model: string | null;
  tier: "simple" | "deep" | "grounded-refusal";
  reason: string;
  fake: boolean;
  retrieval: {
    embed_ms: number;
    search_ms: number;
    threshold: number;
    chunks: RetrievedChunkMeta[];
  };
}

export interface ChatDone {
  model: string | null;
  usage: { input_tokens?: number; output_tokens?: number };
  cost_usd: number;
  latency_ms: number;
}

export type MessagePart =
  { type: "text"; text: string } | { type: "cite"; id: string; index: number };

export interface UserMessage {
  role: "user";
  text: string;
}

export interface AssistantMessage {
  role: "assistant";
  parts: MessagePart[];
  meta?: ChatMeta;
  done?: ChatDone;
}

export type ChatMessage = UserMessage | AssistantMessage;

export interface ChatApiError {
  code: string;
  message: string;
}

export type ChatStatus = "idle" | "streaming" | "error";
