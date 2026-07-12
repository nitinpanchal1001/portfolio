import type { ChatApiError, ChatDone, ChatMeta } from "./types";

/**
 * POST /chat and parse the SSE stream. EventSource can't POST, so this reads
 * the response body manually: blocks separated by \n\n, each carrying
 * `event:` and `data:` lines.
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface StreamCallbacks {
  onMeta: (meta: ChatMeta) => void;
  onToken: (text: string) => void;
  onCitation: (id: string, index: number) => void;
  onDone: (done: ChatDone) => void;
}

export class ChatRequestError extends Error {
  constructor(public readonly detail: ChatApiError) {
    super(detail.message);
  }
}

export async function streamChat(
  history: { role: "user" | "assistant"; content: string }[],
  callbacks: StreamCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
    signal,
  });

  if (!response.ok) {
    let detail: ChatApiError = { code: "unknown", message: "Something went sideways." };
    try {
      const body = await response.json();
      detail = { code: body.error ?? "unknown", message: body.message ?? detail.message };
    } catch {
      /* non-JSON error body — keep the default */
    }
    throw new ChatRequestError(detail);
  }
  if (!response.body) throw new ChatRequestError({ code: "no_body", message: "Empty response." });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const dispatch = (block: string) => {
    let event = "";
    let data = "";
    for (const line of block.split("\n")) {
      if (line.startsWith("event: ")) event = line.slice(7);
      else if (line.startsWith("data: ")) data = line.slice(6);
    }
    if (!event || !data) return;
    const payload = JSON.parse(data);
    if (event === "meta") callbacks.onMeta(payload);
    else if (event === "token") callbacks.onToken(payload.text);
    else if (event === "citation") callbacks.onCitation(payload.id, payload.index);
    else if (event === "done") callbacks.onDone(payload);
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let boundary: number;
    while ((boundary = buffer.indexOf("\n\n")) !== -1) {
      dispatch(buffer.slice(0, boundary));
      buffer = buffer.slice(boundary + 2);
    }
  }
  if (buffer.trim()) dispatch(buffer);
}
