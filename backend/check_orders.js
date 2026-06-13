// DNS override for systems with restricted DNS
const dns = require("dns");
dns.setServers(['8.8.8.8', '8.8.4.4']);

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Order = require("./models/order.model");
const User = require("./models/user.model");
const Shop = require("./models/shop.model");


const run = async () => {
  await connectDB();
  const orders = await Order.find({}).populate("user", "fullName email").populate("shop", "name");
  console.log("📦 ORDERS IN DATABASE:", JSON.stringify(orders, null, 2));
  mongoose.connection.close();
};

run();
