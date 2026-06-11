const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  // Track online users and admin
  const onlineUsers = new Map(); // socketId → userId
  let adminSocket = null;

  io.on("connection", (socket) => {
    console.log("🔌 New connection:", socket.id);

    // ─── USER joins their own room ───────────────────────────────────────────
    socket.on("user_join", ({ userId, userName }) => {
      socket.join(`user_${userId}`);
      onlineUsers.set(socket.id, { userId, userName });
      console.log(`👤 User joined: ${userName} (${userId})`);

      // Notify admin if online
      if (adminSocket) {
        adminSocket.emit("user_online", { userId, userName });
      }
    });

    // ─── ADMIN joins the admin room ──────────────────────────────────────────
    socket.on("admin_join", () => {
      socket.join("admin_room");
      adminSocket = socket;
      console.log("🛡️  Admin connected:", socket.id);
    });

    // ─── USER sends message to admin ────────────────────────────────────────
    socket.on("user_message", ({ userId, userName, text }) => {
      const messageData = {
        userId,
        userName,
        sender: "user",
        text,
        timestamp: new Date().toISOString(),
      };

      // Send to admin room
      io.to("admin_room").emit("receive_message", messageData);

      // Echo back to sender
      socket.emit("message_sent", messageData);

      console.log(`💬 User [${userName}]: ${text}`);
    });

    // ─── ADMIN sends reply to specific user ─────────────────────────────────
    socket.on("admin_message", ({ userId, text }) => {
      const messageData = {
        userId,
        userName: "Admin",
        sender: "admin",
        text,
        timestamp: new Date().toISOString(),
      };

      // Send to the specific user's room
      io.to(`user_${userId}`).emit("receive_message", messageData);

      // Echo back to admin
      socket.emit("message_sent", messageData);

      console.log(`🛡️  Admin → [${userId}]: ${text}`);
    });

    // ─── Disconnect ──────────────────────────────────────────────────────────
    socket.on("disconnect", () => {
      const userInfo = onlineUsers.get(socket.id);
      if (userInfo && adminSocket) {
        adminSocket.emit("user_offline", userInfo);
      }
      onlineUsers.delete(socket.id);
      if (adminSocket?.id === socket.id) {
        adminSocket = null;
        console.log("🛡️  Admin disconnected");
      }
      console.log("❌ Disconnected:", socket.id);
    });
  });

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
  });
});
