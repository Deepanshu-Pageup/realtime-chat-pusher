import { publishRealtimeEvent } from "../../config/realtime";
import { AppError } from "../../common/app-error";
import type { ChatMessage } from "./chat.types";


export const sendMessage = async (
    channel: string, username: string, message: string
): Promise<ChatMessage> => {

    const newMessage: ChatMessage = {
        id: crypto.randomUUID(),
        username,
        message,
        createdAt: new Date().toISOString(),
    };

    try {
        await publishRealtimeEvent({ channel, event: "new-message", data: newMessage });
    } catch (error) {
        console.error("Realtime publish failed:", error);
        throw new AppError(
            502,
            "Could not deliver the message. Please try again.",
            "BROADCAST_FAILED"
        );
    }

    return newMessage;
};

