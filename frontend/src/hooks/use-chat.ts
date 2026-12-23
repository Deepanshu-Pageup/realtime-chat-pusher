import { useEffect, useState } from "react";
import { RealtimeClient } from "@realtime-server/realtime-client";
import { apiBaseUrl } from "../lib/api";
import type { ChatMessage } from "../types/chat.type";

export type ChatConnectionState = "connecting" | "connected" | "unavailable" | "failed";

function isChatMessage(value: unknown): value is ChatMessage {
    if (!value || typeof value !== "object") return false;
    const message = value as Partial<ChatMessage>;
    return typeof message.id === "string" && typeof message.username === "string"
        && typeof message.message === "string" && typeof message.createdAt === "string";
}

export function useChat(room: string, token: string) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [connectionState, setConnectionState] = useState<ChatConnectionState>("connecting");
    const [connectionError, setConnectionError] = useState<string | null>(null);

    useEffect(() => {

        const url = import.meta.env.VITE_PUBLIC_REALTIME_WS_URL;
        const appKey = import.meta.env.VITE_PUBLIC_REALTIME_APP_KEY;
        let client: RealtimeClient;
        try {
            if (!url || !appKey) throw new Error("Missing realtime configuration");
            client = new RealtimeClient(url, appKey, {
                authEndpoint: `${apiBaseUrl}/chat/auth`,
                authHeaders: { Authorization: `Bearer ${token}` },
            });
        } catch {
            setConnectionState("failed");
            setConnectionError("Could not initialize the realtime connection. Check the WebSocket configuration.");
            return;
        }
        const offState = client.onStateChange(state => {
            const unavailable = state === "reconnecting" || state === "disconnected";
            setConnectionState(unavailable ? "unavailable" : "connecting");
            setConnectionError(unavailable ? "Realtime connection unavailable. Retrying..." : null);
        });
        // The SDK reports a connected socket before the room acknowledges our subscription.
        const offFrame = client.onFrame(({ direction, type, payload }) => {
            if (direction === "received" && type === "subscription_succeeded" &&
                payload && typeof payload === "object" && "channel" in payload && payload.channel === room) {
                setConnectionState("connected");
                setConnectionError(null);
            }
        });
        const offError = client.onSubscriptionError(channelName => {
            if (channelName !== room) return;
            setConnectionState("failed");
            setConnectionError("Could not join the chat room.");
        });
        const channel = client.subscribe(room);
        const unbind = channel.bind("new-message", message => {
            if (!isChatMessage(message)) return;
            setMessages(previous => previous.some(item => item.id === message.id)
                ? previous : [...previous, message]);
        });
        return () => {
            unbind();
            offError();
            offFrame();
            offState();
            channel.unsubscribe();
            client.disconnect();
        };
    }, [room, token]);

    return { messages, connectionState, isConnected: connectionState === "connected", connectionError };
}

