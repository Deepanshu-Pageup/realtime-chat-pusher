import { useState } from "react";
import type { ChatSession } from "../types/chat.type";

const storageKey = "private-chat-session";

export function useChatSession() {
  const [session, setSession] = useState<ChatSession | null>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      return saved?.token && saved.channel && saved.username ? saved : null;
    } catch {
      return null;
    }
  });

  function changeSession(next: ChatSession | null) {
    setSession(next);
    try {
      if (next) sessionStorage.setItem(storageKey, JSON.stringify(next));
      else sessionStorage.removeItem(storageKey);
    } catch {
      // The chat still works when browser storage is unavailable.
    }
  }

  return { session, changeSession };
}
