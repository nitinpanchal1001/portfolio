"use client";

import { useCallback, useRef, useState } from "react";

import { ChatRequestError, streamChat } from "./client";
import type { AssistantMessage, ChatApiError, ChatMessage, ChatStatus } from "./types";

/** Serialize an assistant part-list back to plain text for the API history. */
function partsToText(message: AssistantMessage): string {
  return message.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join("")
    .trim();
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState<ChatApiError | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || status === "streaming") return;

      setError(null);
      setStatus("streaming");

      const history = [
        ...messages.map((m) => ({
          role: m.role,
          content: m.role === "user" ? m.text : partsToText(m),
        })),
        { role: "user" as const, content: trimmed },
      ];

      // Optimistic user message + empty assistant shell that the stream fills.
      setMessages((prev) => [
        ...prev,
        { role: "user", text: trimmed },
        { role: "assistant", parts: [] },
      ]);

      const patchAssistant = (patch: (message: AssistantMessage) => AssistantMessage) => {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last?.role === "assistant") next[next.length - 1] = patch(last);
          return next;
        });
      };

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamChat(
          history,
          {
            onMeta: (meta) => patchAssistant((m) => ({ ...m, meta })),
            onToken: (tokenText) =>
              patchAssistant((m) => {
                const parts = [...m.parts];
                const last = parts[parts.length - 1];
                if (last?.type === "text") {
                  parts[parts.length - 1] = { ...last, text: last.text + tokenText };
                } else {
                  parts.push({ type: "text", text: tokenText });
                }
                return { ...m, parts };
              }),
            onCitation: (id, index) =>
              patchAssistant((m) => ({ ...m, parts: [...m.parts, { type: "cite", id, index }] })),
            onDone: (done) => patchAssistant((m) => ({ ...m, done })),
          },
          controller.signal,
        );
        setStatus("idle");
      } catch (err) {
        // Drop the empty assistant shell and surface a designed error state.
        setMessages((prev) =>
          prev[prev.length - 1]?.role === "assistant" &&
          (prev[prev.length - 1] as AssistantMessage).parts.length === 0
            ? prev.slice(0, -1)
            : prev,
        );
        if (err instanceof ChatRequestError) setError(err.detail);
        else if ((err as Error).name !== "AbortError")
          setError({ code: "network", message: "Couldn't reach the agent — is the API up?" });
        setStatus("error");
      } finally {
        abortRef.current = null;
      }
    },
    [messages, status],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  return { messages, status, error, send, stop };
}
