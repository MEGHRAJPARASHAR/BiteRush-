// DNS override for systems with restricted DNS
const dns = require("dns");
dns.setServers(['8.8.8.8', '8.8.4.4']);

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Cart = require("./models/cart.model");
const User = require("./models/user.model");

const run = async () => {
  await connectDB();
  const carts = await Cart.find({}).populate("user", "fullName email role").populate("items.item", "name price");
  console.log("🛒 CURRENT CARTS IN DATABASE:", JSON.stringify(carts, null, 2));
  
  const users = await User.find({}, "fullName email role");
  console.log("👤 CURRENT USERS:", JSON.stringify(users, null, 2));
  
  mongoose.connection.close();
};

run();
