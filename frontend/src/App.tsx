import { useChatSession } from "./hooks/use-chat-session";
import { ConversationPage } from "./pages/ConversationPage";
import { LobbyPage } from "./pages/LobbyPage";
import "./App.css";

export default function App() {
  const { session, changeSession } = useChatSession();

  return <main className="chat-shell">
    {session
      ? <ConversationPage key={session.token} session={session} onExit={() => changeSession(null)} />
      : <LobbyPage onEnter={changeSession} />}
  </main>;
}
