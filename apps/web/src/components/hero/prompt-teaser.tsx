"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

import { useChatContext } from "@/components/chat/chat-provider";
import { springSnappy } from "@/lib/motion";

/**
 * The chat input in the hero — the narrative center of the page. Rotates
 * example questions; clicking opens the real chat panel (⌘K works too).
 */

const PROMPTS = [
  "Ask me about the voice agent…",
  "How did he cut inference costs 40%?",
  "What's the most complex system he's built?",
  "How does Themis eliminate hallucinated citations?",
  "Is he stronger in backend or frontend?",
];

const ROTATE_MS = 3400;

export function PromptTeaser() {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const { openChat } = useChatContext();

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % PROMPTS.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [reduceMotion]);

  return (
    <div className="w-full max-w-xl">
      <button
        type="button"
        onClick={openChat}
        aria-haspopup="dialog"
        aria-label="Open the portfolio chat"
        className="group flex w-full items-center gap-3 rounded-lg border-2 border-ink bg-surface px-5 py-4 text-left shadow-brutal transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-brutal-sm"
      >
        {/* status dot */}
        <span className="relative flex size-2 shrink-0">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-40" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>

        {/* rotating placeholder */}
        <span className="relative h-5 flex-1 overflow-hidden text-sm text-muted">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={index}
              initial={reduceMotion ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduceMotion ? undefined : { y: -12, opacity: 0 }}
              transition={springSnappy}
              className="absolute inset-0 truncate"
            >
              {PROMPTS[index]}
            </motion.span>
          </AnimatePresence>
        </span>

        <kbd className="hidden shrink-0 rounded-md border-2 border-ink bg-surface-raised px-1.5 py-0.5 font-mono text-[10px] text-foreground sm:block">
          ⌘K
        </kbd>
      </button>
    </div>
  );
}
