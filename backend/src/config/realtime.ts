import { env } from "./env";

interface RealtimeEvent {
    channel: string;
    event: string;
    data: unknown;
    excludeSocketId?: string;
}

export async function publishRealtimeEvent(event: RealtimeEvent): Promise<void> {
    const response = await fetch(`${env.REALTIME_API_URL.replace(/\/+$/, "")}/events`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-app-key": env.REALTIME_APP_KEY,
            "x-app-secret": env.REALTIME_APP_SECRET,
        },
        body: JSON.stringify(event),
        signal: AbortSignal.timeout(8000),
        redirect: "error",
    });
    await response.body?.cancel();
    if (!response.ok) throw new Error(`Realtime publish returned HTTP ${response.status}`);
}
