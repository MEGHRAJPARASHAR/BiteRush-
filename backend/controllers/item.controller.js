const Item = require("../models/item.model");
const Shop = require("../models/shop.model");

// @desc  Get all items
// @route GET /api/item
const getAllItems = async (req, res) => {
  try {
    const items = await Item.find().populate("shop", "name city");
    res.status(200).json({ message: "Items fetched", data: items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get item by ID
// @route GET /api/item/:id
const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("shop", "name city state");
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.status(200).json({ message: "Item fetched", data: item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Create an item in a shop
// @route POST /api/item/:shopId/create-item
const createItem = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.shopId);
    if (!shop) return res.status(404).json({ message: "Shop not found" });

    if (shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: You don't own this shop" });
    }

    const { name, description, category, price, foodType } = req.body;

    const item = await Item.create({
      name,
      description,
      category,
      price: Number(price),
      foodType,
      shop: shop._id,
      image: req.file?.path || "",
    });

    // Add item reference to shop
    shop.items.push(item._id);
    await shop.save();

    res.status(201).json({ message: "Item created successfully", data: item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update an item
// @route PUT /api/item/:id
const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("shop");
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (item.shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: You don't own this item" });
    }

    const allowed = ["name", "description", "category", "foodType", "isAvailable"];
    const updateFields = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updateFields[key] = req.body[key];
    }
    if (req.body.price !== undefined) {
      const parsedPrice = Number(req.body.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ message: "Valid non-negative price is required" });
      }
      updateFields.price = parsedPrice;
    }
    if (req.file?.path) updateFields.image = req.file.path;

    const updated = await Item.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ message: "Item updated successfully", data: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Delete an item
// @route DELETE /api/item/:id
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("shop");
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (item.shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: You don't own this item" });
    }

    // Remove item reference from shop
    await Shop.findByIdAndUpdate(item.shop._id, { $pull: { items: item._id } });
    await Item.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllItems, getItemById, createItem, updateItem, deleteItem };
