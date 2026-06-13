const express = require("express");
const router = express.Router();
const passport = require("../config/passport");
const {
  signUp, signIn, getMe, logOut,
  forgotPassword, verifyOTP, resetPassword,
} = require("../controllers/auth.controller");
const protectRoute = require("../middlewares/auth.middleware");
const { authLimiter } = require("../middlewares/rateLimiter.middleware");
const generateToken = require("../utils/generateToken");

// Public routes
router.post("/signup", authLimiter, signUp);
router.post("/signin", authLimiter, signIn);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/verify-otp", authLimiter, verifyOTP);
router.post("/reset-password", authLimiter, resetPassword);

// Google OAuth
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: `${process.env.FRONTEND_URL}/signin` }),
  (req, res) => {
    generateToken(req.user._id, res);
    res.redirect(`${process.env.FRONTEND_URL}/`);
  }
);

// Protected routes
router.get("/me", protectRoute, getMe);
router.post("/logout", protectRoute, logOut);

module.exports = router;
