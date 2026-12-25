import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { ChefHat, Mail, KeyRound, Lock, ArrowLeft, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import "./Auth.css";
import "./ForgotPassword.css";

const STEPS = ["email", "otp", "reset", "done"];

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      toast.success("OTP sent to your email!");
      setStep("otp");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/verify-otp", { email, otp });
      setResetToken(res.data?.data?.resetToken || "");
      toast.success("OTP verified!");
      setStep("reset");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { email, newPassword, resetToken });
      toast.success("Password reset successfully!");
      setResetToken("");
      setStep("done");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">
        <div className="forgot-logo">
          <ChefHat size={32} style={{ color: "var(--brand-from)" }} />
          <span className="logo-text">Bite<span className="logo-accent">Rush</span></span>
        </div>

        <AnimatePresence mode="wait">
          {step === "email" && (
            <motion.div key="email" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div className="forgot-icon-circle"><Mail size={28} /></div>
              <h2 className="forgot-title">Forgot Password?</h2>
              <p className="forgot-sub">Enter your email and we'll send you a reset OTP.</p>
              <form onSubmit={handleSendOTP}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required id="forgot-email" />
                </div>
                <button type="submit" className="btn btn-primary btn-full" disabled={loading} id="send-otp-btn">
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              </form>
            </motion.div>
          )}

          {step === "otp" && (
            <motion.div key="otp" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div className="forgot-icon-circle"><KeyRound size={28} /></div>
              <h2 className="forgot-title">Enter OTP</h2>
              <p className="forgot-sub">Check <strong>{email}</strong> for the 6-digit code.</p>
              <form onSubmit={handleVerifyOTP}>
                <div className="form-group">
                  <input type="text" className="form-input otp-input" placeholder="000000" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/, "").slice(0, 6))} maxLength={6} required id="forgot-otp" />
                </div>
                <button type="submit" className="btn btn-primary btn-full" disabled={loading || otp.length !== 6} id="verify-otp-btn">
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
                <button type="button" className="btn btn-ghost btn-full" style={{ marginTop: 8 }} onClick={() => setStep("email")}>
                  <ArrowLeft size={14} /> Change email
                </button>
              </form>
            </motion.div>
          )}

          {step === "reset" && (
            <motion.div key="reset" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div className="forgot-icon-circle"><Lock size={28} /></div>
              <h2 className="forgot-title">New Password</h2>
              <p className="forgot-sub">Choose a strong new password for your account.</p>
              <form onSubmit={handleReset}>
                <div className="form-group">
                  <input type="password" className="form-input" placeholder="Minimum 6 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} required id="new-password" />
                </div>
                <button type="submit" className="btn btn-primary btn-full" disabled={loading} id="reset-password-btn">
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            </motion.div>
          )}

          {step === "done" && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="forgot-done">
              <CheckCircle size={56} style={{ color: "var(--success)" }} />
              <h2 className="forgot-title">All Done!</h2>
              <p className="forgot-sub">Your password has been reset successfully.</p>
              <Link to="/signin" className="btn btn-primary btn-full">Sign In Now</Link>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ textAlign: "center", marginTop: 20 }}>
          <Link to="/signin" className="auth-link" style={{ fontSize: 13 }}>
            <ArrowLeft size={13} style={{ verticalAlign: "middle" }} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
