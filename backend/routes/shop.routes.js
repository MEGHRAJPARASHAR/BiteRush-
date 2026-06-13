const express = require("express");
const router = express.Router();
const {
  getAllShops, getShopById, createShop, updateShop, deleteShop, getMyShop,
} = require("../controllers/shop.controller");
const protectRoute = require("../middlewares/auth.middleware");
const checkRole = require("../middlewares/checkRole.middleware");
const { uploadShopImage } = require("../middlewares/upload.middleware");

router.get("/", getAllShops);
router.get("/my-shop", protectRoute, checkRole("owner"), getMyShop);
router.get("/:id", getShopById);
router.post("/create-shop", protectRoute, checkRole("owner"), uploadShopImage.single("image"), createShop);
router.put("/:id", protectRoute, checkRole("owner"), uploadShopImage.single("image"), updateShop);
router.delete("/:id", protectRoute, checkRole("owner"), deleteShop);

module.exports = router;
