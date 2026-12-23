import { useState, type FormEvent } from "react";
import { chatRequest } from "../lib/api";

interface MessageComposerProps {
  token: string;
  isConnected: boolean;
  connectionError: string | null;
}

export function MessageComposer({ token, isConnected, connectionError }: MessageComposerProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim() || !isConnected || isSending) return;
    setIsSending(true);
    setError("");
    try {
      await chatRequest("messages", { message: text.trim() }, token);
      setText("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to send message.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className="composer" onSubmit={sendMessage}>
      <div className="message-input"><input aria-label="Message" value={text} disabled={isSending}
        onChange={e => setText(e.target.value)} placeholder="Write a message..." maxLength={1000} />
        <button disabled={isSending || !isConnected || !text.trim()}>Send</button></div>
      {(error || connectionError) && <small className="error" role="alert">{error || connectionError}</small>}
    </form>
  );
}
