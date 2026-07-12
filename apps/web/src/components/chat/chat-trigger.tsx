"use client";

import { useChatContext } from "@/components/chat/chat-provider";

/** Small persistent chat trigger for the header — the hero input scrolls away. */
export function ChatTrigger() {
  const { openChat } = useChatContext();
  return (
    <button
      type="button"
      onClick={openChat}
      aria-haspopup="dialog"
      className="group flex items-center gap-2 rounded-md border-2 border-ink bg-accent-fill px-3 py-1.5 font-mono text-xs font-semibold text-ink shadow-brutal-sm transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
    >
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-ink opacity-40" />
        <span className="relative inline-flex size-1.5 rounded-full bg-ink" />
      </span>
      ask
      <kbd className="hidden rounded border border-ink px-1 text-[9px] text-ink sm:block">⌘K</kbd>
    </button>
  );
}
