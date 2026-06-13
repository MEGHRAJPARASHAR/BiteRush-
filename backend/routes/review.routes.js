const express = require("express");
const router = express.Router();
const { createReview, getShopReviews } = require("../controllers/review.controller");
const protectRoute = require("../middlewares/auth.middleware");
const checkRole = require("../middlewares/checkRole.middleware");

router.post("/", protectRoute, checkRole("user"), createReview);
router.get("/shop/:shopId", getShopReviews);

module.exports = router;
