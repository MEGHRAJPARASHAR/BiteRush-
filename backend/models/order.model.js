const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    deliveryBoy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    items: [
      {
        item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
        name: { type: String, required: true },   // snapshot at checkout
        price: { type: Number, required: true },  // snapshot at checkout
        quantity: { type: Number, required: true },
        image: { type: String },
      },
    ],
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "preparing",
        "ready_for_pickup",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },
    isPaid: { type: Boolean, default: false },
    paymentId: { type: String },
    razorpayOrderId: { type: String },
    deliveryAddress: { type: String, required: true },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1 });
orderSchema.index({ shop: 1 });
orderSchema.index({ deliveryBoy: 1 }, { sparse: true });

const Order = mongoose.model("Order", orderSchema);
module.exports = Order;
