const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const { getIO } = require("../config/socket");

// @desc  Place a new order from cart
// @route POST /api/order/create-order
const createOrder = async (req, res) => {
  try {
    const { deliveryAddress } = req.body;
    if (!deliveryAddress) {
      return res.status(400).json({ message: "Delivery address is required" });
    }

    const cart = await Cart.findOne({ user: req.user._id })
      .populate("shop")
      .populate("items.item");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // Validate items still exist (avoid null crash if an item was deleted after adding to cart)
    const missingItem = cart.items.find((ci) => !ci.item);
    if (missingItem) {
      return res.status(400).json({
        message: "One or more items in your cart are no longer available. Please update your cart.",
      });
    }

    // Build item snapshots
    const orderItems = cart.items.map((ci) => ({
      item: ci.item._id,
      name: ci.item.name,
      price: ci.item.price,
      quantity: Math.max(1, Number(ci.quantity) || 1),
      image: ci.item.image,
    }));

    const DELIVERY_FEE = 30;
    const TAX_RATE = 0.05;
    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const tax = Math.round(subtotal * TAX_RATE);
    const totalPrice = subtotal + DELIVERY_FEE + tax;

    const order = await Order.create({
      user: req.user._id,
      shop: cart.shop._id,
      items: orderItems,
      totalPrice,
      deliveryAddress,
    });

    // Notify shop owner via Socket.IO

    try {
      getIO().to(`shop:${cart.shop._id}`).emit("order:new", {
        orderId: order._id,
        message: "New order received!",
        order,
      });
    } catch (_) {}

    res.status(201).json({ message: "Order placed successfully", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get all orders for logged-in user
// @route GET /api/order
const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("shop", "name image city")
      .sort({ createdAt: -1 });

    res.status(200).json({ message: "Orders fetched", data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get a single order by ID
// @route GET /api/order/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("shop", "name image city address")
      .populate("user", "fullName email mobile")
      .populate("deliveryBoy", "fullName mobile");

    if (!order) return res.status(404).json({ message: "Order not found" });

    // Ensure only the owner of the order, shop owner, or delivery boy can view
    const userId = req.user._id.toString();
    const isCustomer = order.user._id.toString() === userId;
    const isDeliveryBoy = order.deliveryBoy?._id.toString() === userId;

    if (!isCustomer && !isDeliveryBoy) {
      // Check if shop owner
      const shop = await require("../models/shop.model").findById(order.shop._id);
      if (shop?.owner.toString() !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
    }

    res.status(200).json({ message: "Order fetched", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update order status (owner)
// @route PUT /api/order/:orderId/status
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "confirmed", "preparing", "ready_for_pickup", "out_for_delivery", "delivered", "cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findById(req.params.orderId).populate("shop");
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: Not your shop's order" });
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

    res.status(200).json({ message: "Order status updated", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Cancel an order (user)
// @route PUT /api/order/:orderId/cancel
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (!["pending", "confirmed"].includes(order.status)) {
      return res.status(400).json({
        message: "Order cannot be cancelled at this stage",
      });
    }

    order.status = "cancelled";
    await order.save();

    res.status(200).json({ message: "Order cancelled", data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get all orders for a shop (owner)
// @route GET /api/order/shop/:shopId
const getShopOrders = async (req, res) => {
  try {
    const Shop = require("../models/shop.model");
    const shop = await Shop.findById(req.params.shopId);
    if (!shop) return res.status(404).json({ message: "Shop not found" });

    if (shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: Not your shop" });
    }

    const orders = await Order.find({ shop: req.params.shopId })
      .populate("user", "fullName email mobile")
      .populate("deliveryBoy", "fullName mobile")
      .sort({ createdAt: -1 });

    res.status(200).json({ message: "Shop orders fetched", data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getShopOrders,
};
