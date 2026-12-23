export interface ChatMessage {
    id: string;
    username: string;
    message: string;
    createdAt: string;
}

export interface ChatSession {
  token: string;
  username: string;
  channel: string;
  inviteCode?: string;
}
