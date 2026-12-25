const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const generateToken = require("../utils/generateToken");
const { getCookieOptions } = require("../utils/generateToken");
const { sendOTPEmail } = require("../utils/sendEmail");

const ALLOWED_SIGNUP_ROLES = ["user", "owner", "deliveryBoy"];
const MAX_OTP_ATTEMPTS = 5;

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const hashOTP = (otp) =>
  crypto.createHash("sha256").update(String(otp)).digest("hex");

const safeHexEqual = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// @desc  Register a new user
// @route POST /api/auth/signup
const signUp = async (req, res) => {
  try {
    const { fullName, password, mobile, role } = req.body;
    const email = normalizeEmail(req.body.email);

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!ALLOWED_SIGNUP_ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid account role" });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const user = await User.create({
      fullName: String(fullName).trim(),
      email,
      password,
      mobile: mobile ? String(mobile).trim() : undefined,
      role,
    });
    generateToken(user._id, res);

    res.status(201).json({
      message: "Account created successfully",
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("signUp error:", error);
    res.status(500).json({ message: "Failed to create account" });
  }
};

// @desc  Login user
// @route POST /api/auth/signin
const signIn = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.password) {
      return res.status(401).json({
        message: "This account uses Google sign-in. Please use Google to log in.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    generateToken(user._id, res);

    res.status(200).json({
      message: "Signed in successfully",
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("signIn error:", error);
    res.status(500).json({ message: "Failed to sign in" });
  }
};

// @desc  Get current logged-in user
// @route GET /api/auth/me
const getMe = async (req, res) => {
  try {
    res.status(200).json({ message: "User fetched", data: req.user });
  } catch (error) {
    console.error("getMe error:", error);
    res.status(500).json({ message: "Failed to fetch user" });
  }
};

// @desc  Logout user
// @route POST /api/auth/logout
const logOut = async (req, res) => {
  try {
    const { httpOnly, secure, sameSite } = getCookieOptions();
    res.clearCookie("token", { httpOnly, secure, sameSite });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("logOut error:", error);
    res.status(500).json({ message: "Failed to log out" });
  }
};

// @desc  Forgot password — send OTP
// @route POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    // Generic response prevents email enumeration
    if (!user) {
      return res.status(200).json({
        message: "If an account exists with this email, an OTP has been sent.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otp = hashOTP(otp);
    user.otpExpiry = otpExpiry;
    user.otpAttempts = 0;
    await user.save({ validateBeforeSave: false });

    await sendOTPEmail(email, otp);

    res.status(200).json({
      message: "If an account exists with this email, an OTP has been sent.",
    });
  } catch (error) {
    console.error("forgotPassword error:", error);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

// @desc  Verify OTP and issue short-lived password reset token
// @route POST /api/auth/verify-otp
const verifyOTP = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = String(req.body.otp || "").trim();
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email }).select("+otp +otpExpiry +otpAttempts");
    if (!user || !user.otp || !user.otpExpiry) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    if (user.otpExpiry.getTime() < Date.now()) {
      user.otp = undefined;
      user.otpExpiry = undefined;
      user.otpAttempts = 0;
      await user.save({ validateBeforeSave: false });
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    if ((user.otpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.otp = undefined;
      user.otpExpiry = undefined;
      user.otpAttempts = 0;
      await user.save({ validateBeforeSave: false });
      return res.status(429).json({ message: "Too many invalid attempts. Request a new OTP." });
    }

    if (!safeHexEqual(user.otp, hashOTP(otp))) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;
      await user.save({ validateBeforeSave: false });
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // OTP verified — clear it and issue a signed 10-minute reset token
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.otpAttempts = 0;
    await user.save({ validateBeforeSave: false });

    const resetToken = jwt.sign(
      { id: user._id.toString(), purpose: "password_reset" },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    );

    res.status(200).json({
      message: "OTP verified successfully",
      data: { resetToken },
    });
  } catch (error) {
    console.error("verifyOTP error:", error);
    res.status(500).json({ message: "Failed to verify OTP" });
  }
};

// @desc  Reset password using signed resetToken from /verify-otp
// @route POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { newPassword, resetToken } = req.body;

    if (!email || !newPassword || !resetToken) {
      return res.status(400).json({
        message: "Email, reset token, and new password are required",
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    let decoded;
    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Invalid or expired reset token" });
    }

    if (decoded.purpose !== "password_reset" || !decoded.id) {
      return res.status(401).json({ message: "Invalid reset token" });
    }

    const user = await User.findOne({ _id: decoded.id, email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.password = newPassword; // pre-save hook hashes it
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.otpAttempts = 0;
    await user.save();

    res.status(200).json({ message: "Password reset successfully. Please sign in." });
  } catch (error) {
    console.error("resetPassword error:", error);
    res.status(500).json({ message: "Failed to reset password" });
  }
};

module.exports = { signUp, signIn, getMe, logOut, forgotPassword, verifyOTP, resetPassword };
