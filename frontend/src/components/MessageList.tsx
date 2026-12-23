import type { ChatMessage } from "../types/chat.type";

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  return (
    <div className="messages" aria-live="polite">
      {messages.length === 0 ? <div className="empty-state"><p>No messages yet</p></div>
        : messages.map(item => <article className="message" key={item.id}>
          <div className="avatar">{item.username.charAt(0).toUpperCase()}</div>
          <div className="message-body"><div className="message-meta"><strong>{item.username}</strong>
            <time>{new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
          </div><p>{item.message}</p></div>
        </article>)}
    </div>
  );
}
