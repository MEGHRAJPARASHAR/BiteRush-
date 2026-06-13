const express = require("express");
const router = express.Router();
const {
  createOrder, getUserOrders, getOrderById,
  updateOrderStatus, cancelOrder, getShopOrders,
} = require("../controllers/order.controller");
const protectRoute = require("../middlewares/auth.middleware");
const checkRole = require("../middlewares/checkRole.middleware");

router.post("/create-order", protectRoute, checkRole("user"), createOrder);
router.get("/", protectRoute, checkRole("user"), getUserOrders);
router.get("/shop/:shopId", protectRoute, checkRole("owner"), getShopOrders);
router.get("/:id", protectRoute, getOrderById);
router.put("/:orderId/status", protectRoute, checkRole("owner"), updateOrderStatus);
router.put("/:orderId/cancel", protectRoute, checkRole("user"), cancelOrder);

module.exports = router;
