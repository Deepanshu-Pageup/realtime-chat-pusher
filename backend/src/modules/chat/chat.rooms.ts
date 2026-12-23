import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { AppError } from "../../common/app-error";
import { env } from "../../config/env";

interface Member {
    channel: string;
    username: string;
}

const members = new Map<string, Member>();
const invites = new Map<string, string>();

export function enterRoom(username: string, invite?: string) {
    let channel: string;
    let inviteCode: string | undefined;
    if (invite) {
        const invitedChannel = invites.get(invite);
        if (!invitedChannel) throw new AppError(403, "This invite is invalid or already used.");
        channel = invitedChannel;
        invites.delete(invite);
    } else {
        channel = `private-chat-${randomUUID()}`;
        inviteCode = randomBytes(18).toString("base64url");
        invites.set(inviteCode, channel);
    }
    const token = randomBytes(32).toString("base64url");
    members.set(token, { channel, username });
    return { token, channel, username, inviteCode };
}

export function getMember(authorization?: string): Member {
    const token = authorization?.match(/^Bearer ([\w-]+)$/i)?.[1];
    const member = token && members.get(token);
    if (!member) throw new AppError(401, "Your chat session has ended. Start or join a chat again.");
    return member;
}

export function authorizeChannel(member: Member, socketId: string, channel: string) {
    if (member.channel !== channel) throw new AppError(403, "You are not a member of this chat.");
    return createHmac("sha256", env.REALTIME_APP_SECRET)
        .update(`${socketId}:${channel}`).digest("hex");
}
