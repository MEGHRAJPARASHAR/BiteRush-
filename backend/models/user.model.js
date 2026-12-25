const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: [true, "Full name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, select: false },
    mobile: { type: String, trim: true },
    role: {
      type: String,
      enum: ["user", "owner", "deliveryBoy"],
      required: [true, "Role is required"],
    },
    googleId: { type: String, sparse: true },
    avatar: { type: String, default: "" },
    isVerified: { type: Boolean, default: false },
    otp: { type: String, select: false },
    otpExpiry: { type: Date, select: false },
    otpAttempts: { type: Number, default: 0, select: false },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;
  this.password = await bcrypt.hash(this.password, 10);
});


const User = mongoose.model("User", userSchema);
module.exports = User;

