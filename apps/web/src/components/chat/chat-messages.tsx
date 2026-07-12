"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import type { AssistantMessage, ChatMessage, ChatStatus } from "@/lib/chat/types";

/** Message list: user bubbles, streamed assistant answers with inline
 * citation chips, and the routing badge once the answer completes. */

interface MessagesProps {
  messages: ChatMessage[];
  status: ChatStatus;
  onCite: (id: string, chip: HTMLElement) => void;
}

function CiteChip({
  id,
  index,
  onCite,
}: {
  id: string;
  index: number;
  onCite: MessagesProps["onCite"];
}) {
  return (
    <button
      type="button"
      onClick={(e) => onCite(id, e.currentTarget)}
      title={`Show source: ${id}`}
      className="mx-0.5 inline-flex -translate-y-1 items-center rounded border-2 border-ink bg-accent-fill px-1.5 py-px align-baseline font-mono text-[10px] leading-none font-bold text-ink shadow-[2px_2px_0_0_var(--shadow-hard)] transition-all hover:-translate-y-1.5 active:translate-y-0 active:shadow-none"
    >
      {index}
    </button>
  );
}

/** The transparency layer: the pipeline behind this exact answer — retrieval
 * scores vs threshold, latencies, routing rationale, tokens, cost. */
function UnderTheHood({ message }: { message: AssistantMessage }) {
  const { meta, done } = message;
  if (!meta || !done) return null;

  const usage = done.usage ?? {};
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden"
    >
      <div className="mt-2 space-y-3 rounded-md border-2 border-ink bg-surface-raised p-3 font-mono text-[10px] leading-relaxed shadow-brutal-sm">
        <div>
          <p className="mb-1.5 tracking-[0.2em] text-subtle uppercase">
            retrieval · top-{meta.retrieval.chunks.length} · threshold {meta.retrieval.threshold}
          </p>
          <div className="space-y-1">
            {meta.retrieval.chunks.map((chunk) => {
              const passed = chunk.score >= meta.retrieval.threshold;
              return (
                <div key={chunk.cite_id} className="flex items-center gap-2">
                  <span
                    className={`w-32 truncate sm:w-40 ${passed ? "text-muted" : "text-subtle line-through decoration-border-strong"}`}
                    title={chunk.title}
                  >
                    {chunk.cite_id}
                  </span>
                  <span className="relative h-[5px] flex-1 overflow-hidden rounded-sm border border-ink bg-surface">
                    <span
                      className={`absolute inset-y-0 left-0 rounded-full ${passed ? "bg-accent-fill" : "bg-subtle/40"}`}
                      style={{ width: `${Math.min(chunk.score, 1) * 100}%` }}
                    />
                    <span
                      className="absolute inset-y-0 w-[2px] bg-ink"
                      style={{ left: `${meta.retrieval.threshold * 100}%` }}
                    />
                  </span>
                  <span className={`w-10 text-right ${passed ? "text-accent" : "text-subtle"}`}>
                    {chunk.score.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-subtle sm:grid-cols-3">
          <span>
            embed <span className="text-muted">{meta.retrieval.embed_ms}ms</span>
          </span>
          <span>
            search <span className="text-muted">{meta.retrieval.search_ms}ms</span>
          </span>
          <span>
            total <span className="text-muted">{done.latency_ms}ms</span>
          </span>
          <span>
            in <span className="text-muted">{usage.input_tokens ?? 0} tok</span>
          </span>
          <span>
            out <span className="text-muted">{usage.output_tokens ?? 0} tok</span>
          </span>
          <span>
            cost <span className="text-accent">${done.cost_usd.toFixed(4)}</span>
          </span>
        </div>

        <p className="text-subtle">
          router → <span className="text-muted">{meta.model ?? "no LLM call"}</span> · {meta.reason}
        </p>
      </div>
    </motion.div>
  );
}

function RoutingBadge({ message }: { message: AssistantMessage }) {
  const [expanded, setExpanded] = useState(false);
  const { meta, done } = message;
  if (!meta || !done) return null;

  const label =
    meta.tier === "grounded-refusal"
      ? "◦ grounded refusal — no source cleared the threshold"
      : `${meta.tier === "deep" ? "◆" : "⚡"} ${meta.model} · ${meta.reason} · ${done.latency_ms}ms`;

  return (
    <div className="mt-2">
      <p className="font-mono text-[10px] tracking-wide text-subtle">
        {label}
        {meta.fake && (
          <span className="ml-2 rounded border-2 border-ink bg-warning px-1 font-semibold text-ink">
            dev
          </span>
        )}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="ml-2 rounded border-2 border-ink bg-surface px-1.5 py-px font-semibold text-foreground shadow-[2px_2px_0_0_var(--shadow-hard)] transition-all hover:bg-accent-fill active:translate-y-0.5 active:shadow-none"
        >
          {expanded ? "close" : "under the hood"}
        </button>
      </p>
      <AnimatePresence>{expanded && <UnderTheHood message={message} />}</AnimatePresence>
    </div>
  );
}

function AssistantBubble({
  message,
  streaming,
  onCite,
}: {
  message: AssistantMessage;
  streaming: boolean;
  onCite: MessagesProps["onCite"];
}) {
  return (
    <div className="max-w-[92%]">
      <div className="text-sm leading-relaxed text-foreground">
        {message.parts.map((part, i) =>
          part.type === "text" ? (
            <span key={i}>{part.text}</span>
          ) : (
            <CiteChip key={i} id={part.id} index={part.index} onCite={onCite} />
          ),
        )}
        {streaming && (
          <span className="ml-0.5 inline-block h-3.5 w-[8px] animate-pulse border border-ink bg-accent-fill align-middle" />
        )}
      </div>
      <RoutingBadge message={message} />
    </div>
  );
}

export function ChatMessages({ messages, status, onCite }: MessagesProps) {
  return (
    <div className="space-y-5">
      {messages.map((message, i) => {
        const isLast = i === messages.length - 1;
        if (message.role === "user") {
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-end"
            >
              <p className="max-w-[85%] rounded-lg rounded-br-none border-2 border-ink bg-surface-raised px-4 py-2.5 text-sm leading-relaxed shadow-brutal-sm">
                {message.text}
              </p>
            </motion.div>
          );
        }
        return (
          <AssistantBubble
            key={i}
            message={message}
            streaming={isLast && status === "streaming"}
            onCite={onCite}
          />
        );
      })}
    </div>
  );
}
