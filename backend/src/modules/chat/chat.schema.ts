import { z } from "zod";

export const enterRoomSchema = z.object({
    username: z.string().trim().min(1).max(100),
    inviteCode: z.string().trim().length(24).optional(),
});

export const authorizeSchema = z.object({
    socketId: z.string().regex(/^[A-Za-z0-9._-]{1,128}$/),
    channel: z.string().min(1).max(200),
});

export const sendMessageSchema = z.object({
    message: z.string().trim().min(1, "Message is required").max(1000),
});
