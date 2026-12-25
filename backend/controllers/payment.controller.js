const Razorpay = require("razorpay");
const crypto = require("crypto");
const Order = require("../models/order.model");
const Cart = require("../models/cart.model");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc  Create Razorpay order
// @route POST /api/payment/create-razorpay-order
const createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ message: "orderId is required" });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (order.isPaid) {
      return res.status(400).json({ message: "Order is already paid" });
    }

    if (order.status === "cancelled") {
      return res.status(400).json({ message: "Cannot pay for a cancelled order" });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(order.totalPrice * 100), // Convert ₹ to paise
      currency: "INR",
      receipt: `receipt_${order._id}`,
    });

    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    res.status(200).json({
      message: "Razorpay order created",
      data: {
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: order._id,
      },
    });
  } catch (error) {
    console.error("createRazorpayOrder error:", error);
    res.status(500).json({ message: "Failed to create payment order" });
  }
};

// @desc  Verify Razorpay payment signature
// @route POST /api/payment/verify
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return res.status(400).json({ message: "All payment details are required" });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (order.isPaid) {
      return res.status(400).json({ message: "Order is already paid" });
    }

    if (!order.razorpayOrderId || order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({ message: "Payment order mismatch" });
    }

    // Constant-time HMAC-SHA256 verification
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const sigBuf = Buffer.from(String(razorpay_signature), "hex");
    const expectedBuf = Buffer.from(expectedSignature, "hex");
    const isValid =
      sigBuf.length > 0 &&
      sigBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(sigBuf, expectedBuf);

    if (!isValid) {
      return res.status(400).json({ message: "Payment verification failed. Invalid signature." });
    }

    order.isPaid = true;
    order.paymentId = razorpay_payment_id;
    order.status = "confirmed";
    await order.save();

    await Cart.findOneAndDelete({ user: req.user._id });

    res.status(200).json({ message: "Payment verified. Order confirmed!", data: order });
  } catch (error) {
    console.error("verifyPayment error:", error);
    res.status(500).json({ message: "Failed to verify payment" });
  }
};

module.exports = { createRazorpayOrder, verifyPayment };
