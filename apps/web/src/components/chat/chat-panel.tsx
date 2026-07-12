"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { useChatContext } from "./chat-provider";
import { ChatMessages } from "./chat-messages";
import { CiteBeam, type BeamCoords } from "./cite-beam";
import { spring } from "@/lib/motion";
import { useChat } from "@/lib/chat/use-chat";
import { illuminateCite } from "@/lib/citations/illuminate";
import type { ChatApiError } from "@/lib/chat/types";

const SUGGESTED = [
  "What's the most complex system he's built?",
  "How did he achieve ~800ms voice latency?",
  "How did he cut inference costs 40%?",
  "Is he stronger in backend or frontend?",
];

/** Designed degradation states — a rate-limited visitor sees something
 * charming, not a 429. */
const ERROR_TONE: Record<string, string> = {
  rate_limited: "⏳",
  too_many_turns: "💬",
  budget_exceeded: "🔌",
  query_too_long: "✂️",
  network: "📡",
};

function waitForScrollSettle(timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(finish, timeoutMs);
    function finish() {
      clearTimeout(timer);
      window.removeEventListener("scrollend", finish);
      resolve();
    }
    window.addEventListener("scrollend", finish, { once: true });
  });
}

function ErrorCard({ error }: { error: ChatApiError }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="skeu-inset rounded-xl px-4 py-3"
    >
      <p className="text-sm text-muted">
        <span className="mr-2">{ERROR_TONE[error.code] ?? "⚠️"}</span>
        {error.message}
      </p>
    </motion.div>
  );
}

export function ChatPanel() {
  const { open, docked, closeChat, setDocked } = useChatContext();
  const { messages, status, error, send } = useChat();
  const [input, setInput] = useState("");
  const [beam, setBeam] = useState<BeamCoords | null>(null);
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the newest message in view while streaming.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  // Focus the input whenever the panel opens.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeChat();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeChat]);

  const handleCite = useCallback(
    async (id: string, chip: HTMLElement) => {
      // 1. Dock the panel aside so the page is the star.
      setDocked(true);
      if (!reduceMotion) await new Promise((r) => setTimeout(r, 340));
      // 2. Scroll to + illuminate the section.
      const target = illuminateCite(id);
      if (!target || reduceMotion) return;
      // 3. Thread the beam from chip to section once scrolling settles.
      await waitForScrollSettle(750);
      const c = chip.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      if (c.width === 0) return; // chip scrolled out of the DOM's visible box
      setBeam({
        x1: c.left,
        y1: c.top + c.height / 2,
        x2: t.right,
        y2: t.top + Math.min(t.height / 2, 160),
      });
      setTimeout(() => setBeam(null), 1300);
    },
    [reduceMotion, setDocked],
  );

  function submit(text: string) {
    setInput("");
    void send(text);
  }

  const empty = messages.length === 0;

  return (
    <>
      <AnimatePresence>
        {open && !docked && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeChat}
            className="fixed inset-0 z-[55] bg-overlay backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            layout
            role="dialog"
            aria-label="Ask about Nitin's work"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={spring}
            className={
              docked
                ? "skeu-raised fixed top-20 right-4 bottom-4 z-[60] flex w-[min(400px,92vw)] flex-col overflow-hidden rounded-2xl"
                : "skeu-raised fixed top-[8vh] left-1/2 z-[60] flex max-h-[76vh] min-h-[420px] w-[min(680px,94vw)] -translate-x-1/2 flex-col overflow-hidden rounded-2xl"
            }
          >
            {/* header */}
            <header className="flex items-center gap-3 border-b border-[var(--skeu-edge)] px-5 py-3 shadow-[inset_0_1px_0_var(--skeu-hi)]">
              <span className="relative flex size-2 shrink-0">
                {status === "streaming" && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-40" />
                )}
                <span className="skeu-led relative inline-flex size-2" />
              </span>
              <p className="skeu-etch flex-1 font-mono text-xs tracking-[0.2em] text-muted uppercase">
                portfolio agent
              </p>
              <button
                type="button"
                onClick={() => setDocked(!docked)}
                className="skeu-btn rounded-md px-2 py-1 font-mono text-[10px] hover:text-accent"
                title={docked ? "Center the panel" : "Dock aside to see the page"}
              >
                {docked ? "center" : "dock"}
              </button>
              <button
                type="button"
                onClick={closeChat}
                aria-label="Close chat"
                className="skeu-btn rounded-md px-2 py-1 font-mono text-[10px] hover:text-accent"
              >
                esc
              </button>
            </header>

            {/* messages / empty state */}
            <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {empty ? (
                <div className="flex h-full flex-col justify-center gap-5">
                  <p className="text-sm leading-relaxed text-muted">
                    Ask me anything about Nitin&apos;s work. Every claim I make cites the exact
                    section of this page it came from — click a citation to see it.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => submit(q)}
                        className="skeu-btn rounded-full px-3 py-1.5 text-left font-mono text-[11px] hover:text-accent"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <ChatMessages messages={messages} status={status} onCite={handleCite} />
                  {error && <ErrorCard error={error} />}
                </>
              )}
              {empty && error && <ErrorCard error={error} />}
            </div>

            {/* input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(input);
              }}
              className="border-t border-[var(--skeu-edge)] p-3 shadow-[inset_0_1px_0_var(--skeu-hi)]"
            >
              <div className="skeu-inset flex items-center gap-2 rounded-xl px-4 py-2.5 transition-shadow focus-within:shadow-[inset_0_2px_6px_var(--skeu-lo),inset_0_1px_2px_var(--skeu-lo),0_0_0_1px_var(--glow)]">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={status === "streaming" ? "answering…" : "Ask about Nitin's work…"}
                  disabled={status === "streaming"}
                  maxLength={500}
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-subtle"
                />
                <button
                  type="submit"
                  disabled={status === "streaming" || !input.trim()}
                  className="skeu-btn-accent rounded-lg px-3 py-1 font-mono text-[11px] font-medium disabled:opacity-60"
                >
                  ↵
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{beam && <CiteBeam beam={beam} />}</AnimatePresence>
    </>
  );
}
