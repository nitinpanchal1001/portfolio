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
      className="group flex items-center gap-2 rounded-full border border-border-subtle px-3 py-1.5 font-mono text-xs text-muted transition-colors hover:border-accent/50 hover:text-accent"
    >
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-40" />
        <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
      </span>
      ask
      <kbd className="hidden rounded border border-border-subtle px-1 text-[9px] text-subtle sm:block">
        ⌘K
      </kbd>
    </button>
  );
}
