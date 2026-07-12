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
      className="skeu-btn group flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-xs hover:text-accent"
    >
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-40" />
        <span className="skeu-led relative inline-flex size-1.5" />
      </span>
      ask
      <kbd className="skeu-chip-inset hidden rounded px-1 text-[9px] text-subtle sm:block">
        ⌘K
      </kbd>
    </button>
  );
}
