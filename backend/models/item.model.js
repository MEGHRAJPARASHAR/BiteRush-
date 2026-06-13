const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Item name is required"], trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    category: {
      type: String,
      enum: [
        "Snacks", "Main Course", "Desserts", "Pizza",
        "Burgers", "Sandwiches", "Beverages",
        "South Indian", "North Indian", "Chinese",
        "Fast Food", "Others",
      ],
      required: [true, "Category is required"],
    },
    price: { type: Number, required: [true, "Price is required"], min: 0 },
    foodType: {
      type: String,
      enum: ["veg", "non-veg"],
      required: [true, "Food type is required"],
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

itemSchema.index({ shop: 1 });

const Item = mongoose.model("Item", itemSchema);
module.exports = Item;
