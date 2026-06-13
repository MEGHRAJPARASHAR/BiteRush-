const express = require("express");
const router = express.Router();
const { getMyDeliveries, updateDeliveryStatus } = require("../controllers/delivery.controller");
const protectRoute = require("../middlewares/auth.middleware");
const checkRole = require("../middlewares/checkRole.middleware");

router.use(protectRoute, checkRole("deliveryBoy"));

router.get("/my-orders", getMyDeliveries);
router.put("/:orderId/status", updateDeliveryStatus);

module.exports = router;
