const Shop = require("../models/shop.model");
const Item = require("../models/item.model");

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseCuisineTypes = (raw) => {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return raw.split(",").map((s) => s.trim()).filter(Boolean);
  }
};

// @desc  Get all shops (public)
// @route GET /api/shop
const getAllShops = async (req, res) => {
  try {
    const { search, city, state, cuisine } = req.query;
    const filter = {};

    if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
    if (city) filter.city = { $regex: escapeRegex(city), $options: "i" };
    if (state) filter.state = { $regex: escapeRegex(state), $options: "i" };
    if (cuisine) filter.cuisineTypes = { $in: [String(cuisine)] };

    const shops = await Shop.find(filter)
      .populate("owner", "fullName email avatar")
      .sort({ avgRating: -1, createdAt: -1 });

    res.status(200).json({ message: "Shops fetched", data: shops });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get a single shop with menu
// @route GET /api/shop/:id
const getShopById = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id)
      .populate("owner", "fullName email avatar")
      .populate("items");

    if (!shop) return res.status(404).json({ message: "Shop not found" });

    res.status(200).json({ message: "Shop fetched", data: shop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Create a shop
// @route POST /api/shop/create-shop
const createShop = async (req, res) => {
  try {
    const { name, description, city, state, address, cuisineTypes, deliveryTime, minOrderAmount } =
      req.body;

    const existing = await Shop.findOne({ owner: req.user._id });
    if (existing) {
      return res.status(409).json({ message: "You already have a shop. Please edit it instead." });
    }

    const shop = await Shop.create({
      name,
      description,
      city,
      state,
      address,
      cuisineTypes: parseCuisineTypes(cuisineTypes),
      deliveryTime: deliveryTime || 30,
      minOrderAmount: minOrderAmount || 0,
      owner: req.user._id,
      image: req.file?.path || "",
    });

    res.status(201).json({ message: "Shop created successfully", data: shop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update a shop
// @route PUT /api/shop/:id
const updateShop = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: "Shop not found" });

    if (shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: You don't own this shop" });
    }

    const allowed = [
      "name",
      "description",
      "city",
      "state",
      "address",
      "deliveryTime",
      "minOrderAmount",
      "isOpen",
    ];
    const updateFields = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updateFields[key] = req.body[key];
    }
    if (req.body.cuisineTypes !== undefined) {
      updateFields.cuisineTypes = parseCuisineTypes(req.body.cuisineTypes);
    }
    if (req.file?.path) updateFields.image = req.file.path;

    const updated = await Shop.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ message: "Shop updated successfully", data: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Delete a shop
// @route DELETE /api/shop/:id
const deleteShop = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: "Shop not found" });

    if (shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: You don't own this shop" });
    }

    await Item.deleteMany({ shop: shop._id });
    await Shop.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Shop deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get the owner's own shop
// @route GET /api/shop/my-shop
const getMyShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id }).populate("items");
    if (!shop) return res.status(404).json({ message: "You don't have a shop yet" });

    res.status(200).json({ message: "Your shop fetched", data: shop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllShops, getShopById, createShop, updateShop, deleteShop, getMyShop };
