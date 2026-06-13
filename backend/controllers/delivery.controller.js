const Order = require("../models/order.model");
const { getIO } = require("../config/socket");

// @desc  Get all orders assigned to this delivery boy
// @route GET /api/delivery/my-orders
const getMyDeliveries = async (req, res) => {
  try {
    const orders = await Order.find({ deliveryBoy: req.user._id })
      .populate("shop", "name city address")
      .populate("user", "fullName mobile")
      .sort({ createdAt: -1 });

    res.status(200).json({ message: "Deliveries fetched", data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update delivery status
// @route PUT /api/delivery/:orderId/status
const updateDeliveryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["out_for_delivery", "delivered"];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid delivery status" });
    }

    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (!order.deliveryBoy || order.deliveryBoy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: This order is not assigned to you" });
    }

    order.status = status;
    await order.save();

    // Notify customer via Socket.IO
    try {
      getIO().to(`order:${order._id}`).emit("order:status_updated", {
        orderId: order._id,
        status: order.status,
      });
    } catch (_) {}

    res.status(200).json({ message: "Delivery status updated", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMyDeliveries, updateDeliveryStatus };
