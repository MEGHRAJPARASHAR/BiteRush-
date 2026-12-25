if (process.env.FORCE_GOOGLE_DNS === "true") {
  const dns = require("dns");
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}
require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const passport = require("./config/passport");
const connectDB = require("./config/db");
const { initSocket } = require("./config/socket");
const { generalLimiter } = require("./middlewares/rateLimiter.middleware");

// Route imports
const authRoutes = require("./routes/auth.routes");
const shopRoutes = require("./routes/shop.routes");
const itemRoutes = require("./routes/item.routes");
const cartRoutes = require("./routes/cart.routes");
const orderRoutes = require("./routes/order.routes");
const paymentRoutes = require("./routes/payment.routes");
const deliveryRoutes = require("./routes/delivery.routes");
const reviewRoutes = require("./routes/review.routes");

const app = express();
const httpServer = http.createServer(app);

// Needed behind reverse proxies (Railway/Render/Vercel) for rate-limiting & secure cookies
app.set("trust proxy", 1);

// Initialize Socket.IO
initSocket(httpServer);

// Connect to MongoDB
connectDB();

// Normalize CORS origins (supports comma-separated list, strips trailing slashes)
const allowedOrigins = String(process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(passport.initialize());
// Health check (placed before rate limiter so Docker/uptime probes never get throttled)
app.get("/", (req, res) => {
  res.json({ message: "BiteRush API is running!", timestamp: new Date().toISOString() });
});

app.use(generalLimiter);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/shop", shopRoutes);
app.use("/api/item", itemRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/delivery", deliveryRoutes);
app.use("/api/review", reviewRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
});

// Global error handler — avoid leaking internal stack/messages in production
app.use((err, req, res, _next) => {
  console.error("Error:", err.stack || err.message);
  const status = err.status || 500;
  const isProd = process.env.NODE_ENV === "production";
  res.status(status).json({
    message: isProd && status >= 500 ? "Internal server error" : err.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`BiteRush server running on port ${PORT}`);
});
