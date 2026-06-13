const { Server } = require("socket.io");

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL,
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Customer joins a room for their order
    socket.on("join:order", (orderId) => {
      socket.join(`order:${orderId}`);
      console.log(`👤 Socket ${socket.id} joined order room: ${orderId}`);
    });

    // Owner joins a room for their shop
    socket.on("join:shop", (shopId) => {
      socket.join(`shop:${shopId}`);
      console.log(`🏪 Socket ${socket.id} joined shop room: ${shopId}`);
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error("Socket.IO not initialized");
  return io;
};

module.exports = { initSocket, getIO };
