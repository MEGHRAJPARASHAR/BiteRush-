const express = require("express");
const router = express.Router();
const {
  getCart, addToCart, updateCartItem, removeCartItem, clearCart,
} = require("../controllers/cart.controller");
const protectRoute = require("../middlewares/auth.middleware");
const checkRole = require("../middlewares/checkRole.middleware");

router.use(protectRoute, checkRole("user"));

router.get("/", getCart);
router.post("/create-cart", addToCart);
router.put("/update-cart", updateCartItem);
router.delete("/delete-item/:itemId", removeCartItem);
router.delete("/delete-cart", clearCart);

module.exports = router;
