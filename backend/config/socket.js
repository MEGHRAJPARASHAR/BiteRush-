const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Order = require("../models/order.model");
const Shop = require("../models/shop.model");

let io;

const parseCookies = (cookieHeader = "") => {
  const result = {};
  cookieHeader.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  });
  return result;
};

const getAllowedOrigins = () => {
  return String(process.env.FRONTEND_URL || "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);
};

const initSocket = (httpServer) => {
  const origins = getAllowedOrigins();

  io = new Server(httpServer, {
    cors: {
      origin: origins.length > 0 ? origins : false,
      credentials: true,
    },
  });

  // Authenticate every socket connection via httpOnly JWT cookie
  io.use((socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie);
      const token = cookies.token;
      if (!token) return next(new Error("Unauthorized"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Customer, delivery partner, or shop owner joins an authorized order room
    socket.on("join:order", async (orderId) => {
      try {
        if (!orderId || typeof orderId !== "string") return;
        const order = await Order.findById(orderId).populate("shop", "owner");
        if (!order) return;

        const uid = String(socket.userId);
        const isCustomer = order.user?.toString() === uid;
        const isDelivery = order.deliveryBoy?.toString() === uid;
        const isOwner = order.shop?.owner?.toString() === uid;

        if (isCustomer || isDelivery || isOwner) {
          socket.join(`order:${orderId}`);
        }
      } catch (err) {
        console.error("join:order error:", err.message);
      }
    });

    // Only the shop's owner can join its real-time order room
    socket.on("join:shop", async (shopId) => {
      try {
        if (!shopId || typeof shopId !== "string") return;
        const shop = await Shop.findById(shopId).select("owner");
        if (!shop) return;

        if (shop.owner?.toString() === String(socket.userId)) {
          socket.join(`shop:${shopId}`);
        }
      } catch (err) {
        console.error("join:shop error:", err.message);
      }
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error("Socket.IO not initialized");
  return io;
};

module.exports = { initSocket, getIO };
