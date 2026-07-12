"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * Chat orchestration: open/close state, ⌘K binding, and dock mode (panel
 * slides aside so citations can illuminate the page behind it).
 *
 * The panel itself is lazy-loaded on first open — zero chat JS in the
 * critical path (Phase 5 performance contract, honored from day one).
 */

const ChatPanel = dynamic(() => import("./chat-panel").then((m) => m.ChatPanel), { ssr: false });

interface ChatContextValue {
  open: boolean;
  docked: boolean;
  openChat: () => void;
  closeChat: () => void;
  setDocked: (docked: boolean) => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function useChatContext(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatContext must be used inside <ChatProvider>");
  return ctx;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [docked, setDocked] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const openChat = useCallback(() => {
    setHasOpened(true);
    setOpen(true);
  }, []);
  const closeChat = useCallback(() => {
    setOpen(false);
    setDocked(false);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setHasOpened(true);
        setOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const value = useMemo(
    () => ({ open, docked, openChat, closeChat, setDocked }),
    [open, docked, openChat, closeChat],
  );

  return (
    <ChatContext.Provider value={value}>
      {children}
      {hasOpened && <ChatPanel />}
    </ChatContext.Provider>
  );
}
