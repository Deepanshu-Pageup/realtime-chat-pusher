const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { createHmac } = require("node:crypto");
const { once } = require("node:events");

test("only paired sessions can authorize their channel and publish as themselves", async (t) => {
    const events = [];
    const publisher = createServer(async (req, res) => {
        let body = "";
        for await (const chunk of req) body += chunk;
        events.push(JSON.parse(body));
        res.writeHead(200).end();
    });
    async function listen(server) {
        server.listen(0, "127.0.0.1");
        await once(server, "listening");
        t.after(() => new Promise(resolve => server.close(resolve)));
        return `http://127.0.0.1:${server.address().port}`;
    }
    process.env.REALTIME_API_URL = await listen(publisher);
    process.env.REALTIME_APP_KEY = "test-key";
    process.env.REALTIME_APP_SECRET = "test-secret";
    process.env.CORS_ORIGINS = "http://localhost";
    const { app } = require("../src/app.ts");
    const api = await listen(createServer(app));
    async function post(path, body, token, status) {
        const response = await fetch(`${api}/api/chat/${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
            body: JSON.stringify(body),
        });
        assert.equal(response.status, status, path);
        return response.json();
    }

    const host = await post("rooms", { username: "Host" }, null, 201);
    const guest = await post("rooms", { username: "Guest", inviteCode: host.inviteCode }, null, 201);
    await post("rooms", { username: "Third", inviteCode: host.inviteCode }, null, 403);
    const other = await post("rooms", { username: "Other" }, null, 201);
    const request = { socketId: "test-socket", channel: host.channel };
    await post("auth", request, null, 401);
    await post("auth", request, other.token, 403);
    await post("messages", { message: "hello" }, null, 401);
    for (const member of [host, guest]) {
        const { auth } = await post("auth", request, member.token, 200);
        assert.equal(auth, createHmac("sha256", "test-secret").update(`test-socket:${host.channel}`).digest("hex"));
        await post("messages", { message: "hello" }, member.token, 201);
    }
    await post("messages", { message: "hi", username: "Host", channel: host.channel }, other.token, 201);
    assert.deepEqual(events.map(e => [e.channel, e.data.username]), [
        [host.channel, "Host"], [host.channel, "Guest"], [other.channel, "Other"],
    ]);
});
