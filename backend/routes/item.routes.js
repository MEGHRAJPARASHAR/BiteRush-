const express = require("express");
const router = express.Router();
const {
  getAllItems, getItemById, createItem, updateItem, deleteItem,
} = require("../controllers/item.controller");
const protectRoute = require("../middlewares/auth.middleware");
const checkRole = require("../middlewares/checkRole.middleware");
const { uploadItemImage } = require("../middlewares/upload.middleware");

router.get("/", getAllItems);
router.get("/:id", protectRoute, getItemById);
router.post("/:shopId/create-item", protectRoute, checkRole("owner"), uploadItemImage.single("image"), createItem);
router.put("/:id", protectRoute, checkRole("owner"), uploadItemImage.single("image"), updateItem);
router.delete("/:id", protectRoute, checkRole("owner"), deleteItem);

module.exports = router;
