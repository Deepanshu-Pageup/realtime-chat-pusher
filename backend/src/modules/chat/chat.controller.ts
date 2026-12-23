import type { Request, Response } from "express";
import { authorizeSchema, enterRoomSchema, sendMessageSchema } from "./chat.schema";
import { authorizeChannel, enterRoom, getMember } from "./chat.rooms";
import { sendMessage } from "./chat.service";

export function openRoom(req: Request, res: Response) {
    const { username, inviteCode } = enterRoomSchema.parse(req.body);
    res.set("Cache-Control", "no-store").status(201).json(enterRoom(username, inviteCode));
}

export function authorize(req: Request, res: Response) {
    const member = getMember(req.get("authorization"));
    const { socketId, channel } = authorizeSchema.parse(req.body);
    res.set("Cache-Control", "no-store").json({ auth: authorizeChannel(member, socketId, channel) });
}

export async function createMessage(req: Request, res: Response) {
    const member = getMember(req.get("authorization"));
    const { message } = sendMessageSchema.parse(req.body);
    const data = await sendMessage(member.channel, member.username, message);
    res.status(201).json({ success: true, data });
}
