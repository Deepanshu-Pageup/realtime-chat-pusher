import { useState, type FormEvent } from "react";
import { chatRequest } from "../lib/api";
import type { ChatSession } from "../types/chat.type";

export function LobbyPage({ onEnter }: { onEnter: (session: ChatSession) => void }) {
  const [username, setUsername] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function openChat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const session = await chatRequest<ChatSession>("rooms", {
        username, inviteCode: inviteCode.trim() || undefined,
      });
      onEnter(session);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to open chat.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="chat-card lobby">
    <header className="chat-header"><div><h1>Private chat</h1>
      <p className="subtitle">Start a chat for two or enter an invite code to join one.</p>
    </div></header>
    <form className="composer" onSubmit={openChat}>
      <label htmlFor="name">Your name</label>
      <input id="name" required maxLength={100} value={username} onChange={e => setUsername(e.target.value)} />
      <label htmlFor="invite">Invite code (optional)</label>
      <input id="invite" value={inviteCode} onChange={e => setInviteCode(e.target.value)} autoCapitalize="none" spellCheck={false} />
      <button disabled={busy || !username.trim()}>{inviteCode.trim() ? "Join chat" : "Create chat"}</button>
      {error && <small className="error" role="alert">{error}</small>}
    </form>
  </section>;
}
