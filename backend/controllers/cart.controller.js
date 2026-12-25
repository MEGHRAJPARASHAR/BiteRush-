const Cart = require("../models/cart.model");
const Item = require("../models/item.model");

// @desc  Get user's cart
// @route GET /api/cart
const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate("shop", "name image city deliveryTime minOrderAmount")
      .populate("items.item");

    if (!cart) return res.status(200).json({ message: "Cart is empty", data: null });

    res.status(200).json({ message: "Cart fetched", data: cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Add item to cart (or create cart)
// @route POST /api/cart/create-cart
const addToCart = async (req, res) => {
  try {
    const { itemId, quantity = 1 } = req.body;

    const qty = Number(quantity);
    if (!itemId || !Number.isInteger(qty) || qty < 1 || qty > 50) {
      return res.status(400).json({ message: "Valid itemId and quantity (1-50) are required" });
    }

    const item = await Item.findById(itemId).populate("shop");
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (!item.isAvailable) return res.status(400).json({ message: "Item is currently unavailable" });

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      // New cart
      cart = await Cart.create({
        user: req.user._id,
        shop: item.shop._id,
        items: [{ item: item._id, quantity: qty }],
      });
    } else {
      // Check same-shop rule
      if (cart.shop && cart.shop.toString() !== item.shop._id.toString()) {
        return res.status(409).json({
          message:
            "Your cart has items from a different restaurant. Please clear your cart first to add items from this restaurant.",
        });
      }

      const existingItem = cart.items.find((i) => i.item.toString() === itemId);
      if (existingItem) {
        existingItem.quantity = Math.min(50, existingItem.quantity + qty);
      } else {
        cart.items.push({ item: item._id, quantity: qty });
        if (!cart.shop) cart.shop = item.shop._id;
      }
      await cart.save();
    }

    await cart.populate("shop", "name image city deliveryTime minOrderAmount");
    await cart.populate("items.item");

    res.status(200).json({ message: "Item added to cart", data: cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update item quantity in cart
// @route PUT /api/cart/update-cart
const updateCartItem = async (req, res) => {
  try {
    const { itemId, quantity } = req.body;
    if (!itemId || quantity === undefined) {
      return res.status(400).json({ message: "itemId and quantity are required" });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const itemIndex = cart.items.findIndex((i) => i.item.toString() === itemId);
    if (itemIndex === -1) return res.status(404).json({ message: "Item not in cart" });

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty > 50) {
      return res.status(400).json({ message: "Quantity must be an integer up to 50" });
    }

    if (qty <= 0) {
      cart.items.splice(itemIndex, 1);
      if (cart.items.length === 0) cart.shop = undefined;
    } else {
      cart.items[itemIndex].quantity = qty;
    }

    await cart.save();
    await cart.populate("shop", "name image city deliveryTime minOrderAmount");
    await cart.populate("items.item");

    res.status(200).json({ message: "Cart updated", data: cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Remove a single item from cart
// @route DELETE /api/cart/delete-item/:itemId
const removeCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter((i) => i.item.toString() !== req.params.itemId);
    if (cart.items.length === 0) cart.shop = undefined;
    await cart.save();

    res.status(200).json({ message: "Item removed from cart", data: cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Clear entire cart
// @route DELETE /api/cart/delete-cart
const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndDelete({ user: req.user._id });
    res.status(200).json({ message: "Cart cleared" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
