const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, maxLength: 500, default: "" },
  },
  { timestamps: true }
);

// One review per order
reviewSchema.index({ user: 1, order: 1 }, { unique: true });
reviewSchema.index({ shop: 1 });

const Review = mongoose.model("Review", reviewSchema);
module.exports = Review;
