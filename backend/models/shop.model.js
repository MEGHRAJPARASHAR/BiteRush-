const mongoose = require("mongoose");

const shopSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Shop name is required"], trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    city: { type: String, required: [true, "City is required"], trim: true },
    state: { type: String, required: [true, "State is required"], trim: true },
    address: { type: String, required: [true, "Address is required"] },
    cuisineTypes: [{ type: String }],
    isOpen: { type: Boolean, default: true },
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 },
    deliveryTime: { type: Number, default: 30 }, // in minutes
    minOrderAmount: { type: Number, default: 0 },
    items: [{ type: mongoose.Schema.Types.ObjectId, ref: "Item" }],
  },
  { timestamps: true }
);

shopSchema.index({ owner: 1 });
shopSchema.index({ city: 1, state: 1 });

const Shop = mongoose.model("Shop", shopSchema);
module.exports = Shop;
