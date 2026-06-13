const express = require("express");
const router = express.Router();
const { createRazorpayOrder, verifyPayment } = require("../controllers/payment.controller");
const protectRoute = require("../middlewares/auth.middleware");
const checkRole = require("../middlewares/checkRole.middleware");

router.post("/create-razorpay-order", protectRoute, checkRole("user"), createRazorpayOrder);
router.post("/verify", protectRoute, checkRole("user"), verifyPayment);

module.exports = router;
