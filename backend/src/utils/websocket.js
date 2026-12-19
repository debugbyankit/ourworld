import jwt from "jsonwebtoken";

const clients = new Map(); // userId -> { ws, role }

export function setupWebSocket(wss) {
  wss.on("connection", (ws) => {
    let userId = null;
    let userRole = null;

    ws.on("message", async (data) => {
      try {
        const msg = JSON.parse(data);

        if (msg.type === "auth") {
          const decoded = jwt.verify(msg.token, process.env.JWT_SECRET);
          userId = decoded.userId;
          userRole = decoded.role;
          clients.set(userId, { ws, role: userRole });
          ws.send(JSON.stringify({ type: "auth_ok", userId, role: userRole }));
          broadcast(userId, { type: "presence", userId, online: true, role: userRole });
          return;
        }

        if (!userId) return;

        if (msg.type === "chat") {
          broadcastAll({
            type: "chat",
            id: msg.id || `${Date.now()}-${Math.random()}`,
            content: msg.content || null,
            mediaUrl: msg.mediaUrl || null,
            mediaType: msg.mediaType || null,
            msgType: msg.msgType || "text",
            senderId: userId,
            senderRole: userRole,
            replyToId: msg.replyToId || null,
            replyToContent: msg.replyToContent || null,
            createdAt: new Date().toISOString(),
            seen: false,
            deleted: false,
          });
          return;
        }

        if (msg.type === "delete_message") {
          broadcastAll({ type: "delete_message", id: msg.id, senderId: userId });
          return;
        }

        if (msg.type === "reaction") {
          broadcastAll({ type: "reaction", messageId: msg.messageId, emoji: msg.emoji, senderId: userId, senderRole: userRole });
          return;
        }

        if (msg.type === "seen") {
          broadcast(userId, { type: "seen", messageIds: msg.messageIds, seenBy: userId });
          return;
        }

        if (msg.type === "typing") {
          broadcast(userId, { type: "typing", senderRole: userRole, isTyping: msg.isTyping });
          return;
        }

        // WebRTC signaling
        if (["offer", "answer", "ice-candidate", "call-request", "call-accept", "call-decline", "call-end"].includes(msg.type)) {
          broadcastAll({ ...msg, fromId: userId, fromRole: userRole });
          return;
        }

      } catch (e) {
        console.error("WebSocket error:", e);
      }
    });

    ws.on("close", () => {
      if (userId) {
        clients.delete(userId);
        broadcast(userId, { type: "presence", userId, online: false, role: userRole });
      }
    });
  });
}

function broadcast(senderId, payload) {
  const str = JSON.stringify(payload);
  clients.forEach(({ ws }, id) => {
    if (id !== senderId && ws.readyState === 1) ws.send(str);
  });
}

function broadcastAll(payload) {
  const str = JSON.stringify(payload);
  clients.forEach(({ ws }) => {
    if (ws.readyState === 1) ws.send(str);
  });
}

export function getOnlineUsers() {
  return Array.from(clients.entries()).map(([id, { role }]) => ({ id, role }));
}
