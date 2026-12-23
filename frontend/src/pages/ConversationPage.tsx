import { MessageComposer } from "../components/MessageComposer";
import { MessageList } from "../components/MessageList";
import { useChat } from "../hooks/use-chat";
import type { ChatSession } from "../types/chat.type";

export function ConversationPage({ session, onExit }: { session: ChatSession; onExit: () => void }) {
  const { messages, connectionState, isConnected, connectionError } = useChat(session.channel, session.token);

  return <section className="chat-card">
    <header className="chat-header">
      <div><h1>Private chat</h1><p className="subtitle">Chatting as {session.username}</p></div>
      <span className={`status status-${connectionState}`}><i />{connectionState}</span>
      <button type="button" onClick={onExit}>Exit chat</button>
    </header>
    {session.inviteCode && <div className="invite-box">
      <label htmlFor="share">Share this single-use invite code with your guest</label>
      <input id="share" readOnly value={session.inviteCode} onFocus={e => e.target.select()} />
    </div>}
    <MessageList messages={messages} />
    <MessageComposer token={session.token} isConnected={isConnected} connectionError={connectionError} />
  </section>;
}
