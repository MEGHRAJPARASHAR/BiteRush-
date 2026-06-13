const Review = require("../models/review.model");
const Shop = require("../models/shop.model");
const Order = require("../models/order.model");

// @desc  Submit a review (one per order)
// @route POST /api/review
const createReview = async (req, res) => {
  try {
    const { shopId, orderId, rating, comment } = req.body;

    if (!shopId || !orderId || !rating) {
      return res.status(400).json({ message: "shopId, orderId and rating are required" });
    }

    // Verify this order belongs to the user and is delivered
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: Not your order" });
    }

    if (order.status !== "delivered") {
      return res.status(400).json({ message: "You can only review delivered orders" });
    }

    // Check for duplicate review
    const existing = await Review.findOne({ user: req.user._id, order: orderId });
    if (existing) {
      return res.status(409).json({ message: "You have already reviewed this order" });
    }

    const review = await Review.create({
      user: req.user._id,
      shop: shopId,
      order: orderId,
      rating,
      comment,
    });

    // Update shop's average rating
    const allReviews = await Review.find({ shop: shopId });
    const totalRatings = allReviews.length;
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / totalRatings;

    await Shop.findByIdAndUpdate(shopId, {
      avgRating: Math.round(avgRating * 10) / 10,
      totalRatings,
    });

    await review.populate("user", "fullName avatar");
    res.status(201).json({ message: "Review submitted successfully", data: review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get reviews for a shop
// @route GET /api/review/shop/:shopId
const getShopReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ shop: req.params.shopId })
      .populate("user", "fullName avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({ message: "Reviews fetched", data: reviews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReview, getShopReviews };
