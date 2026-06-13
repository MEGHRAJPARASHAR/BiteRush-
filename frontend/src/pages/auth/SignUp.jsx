import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signUp, clearError } from "../../features/auth/authSlice";
import { ChefHat, Eye, EyeOff, Mail, Lock, User, Phone } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import "./Auth.css";

const ROLES = [
  { value: "user", label: "Customer", emoji: "🍽️", desc: "Order food from restaurants" },
  { value: "owner", label: "Restaurant Owner", emoji: "🏪", desc: "Manage your shop & menu" },
  { value: "deliveryBoy", label: "Delivery Partner", emoji: "🛵", desc: "Deliver orders to customers" },
];

const SignUp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ fullName: "", email: "", password: "", mobile: "", role: "user" });
  const [showPass, setShowPass] = useState(false);

  useEffect(() => { if (user) navigate("/"); }, [user]);
  useEffect(() => { dispatch(clearError()); }, []);
  useEffect(() => { if (error) toast.error(error); }, [error]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(signUp(form));
    if (signUp.fulfilled.match(res)) {
      toast.success("Account created! Welcome to BiteRush 🎉");
      navigate("/");
    }
  };

  return (
    <div className="auth-page">
      {/* Left Panel */}
      <div className="auth-left">
        <div className="auth-brand">
          <ChefHat size={48} className="auth-logo-icon" />
          <h1 className="auth-brand-name">BiteRush</h1>
          <p className="auth-brand-tagline">Join thousands of food lovers</p>
        </div>
        <div className="auth-food-emojis">
          {"🍕 🍔 🍜 🍣 🌮 🍰 🥗 🍱 🍛 🍟".split(" ").map((e, i) => (
            <motion.span
              key={i}
              className="food-emoji"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 2.5 + i * 0.2, repeat: Infinity, delay: i * 0.1 }}
            >{e}</motion.span>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="auth-right">
        <motion.div
          className="auth-card auth-card--wide"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="auth-title">Create account</h2>
          <p className="auth-sub">Join BiteRush today</p>

          {form.role === "user" ? (
            <>
              <a href="/api/auth/google" className="google-btn" id="google-signup-btn">
                <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/><path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/><path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/><path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/></svg>
                Continue with Google
              </a>
              <div className="auth-divider"><span>or</span></div>
            </>
          ) : (
            <motion.div
              className="role-info-banner"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              key={form.role}
            >
              ⚠️ Signing up as a <strong>{form.role === "owner" ? "Restaurant Owner" : "Delivery Partner"}</strong> requires you to manually fill in the form below. Google Signup is not available for this role.
            </motion.div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Role Selector */}
            <div className="form-group">
              <label className="form-label">I am a...</label>
              <div className="role-grid">
                {ROLES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    className={`role-card ${form.role === r.value ? "role-card--active" : ""}`}
                    onClick={() => setForm({ ...form, role: r.value })}
                    id={`role-${r.value}`}
                  >
                    <span className="role-emoji">{r.emoji}</span>
                    <span className="role-label">{r.label}</span>
                    <span className="role-desc">{r.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="input-icon-wrap">
                  <User size={16} className="input-icon" />
                  <input type="text" name="fullName" className="form-input input-with-icon" placeholder="Your full name" value={form.fullName} onChange={handleChange} required id="signup-name" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Mobile</label>
                <div className="input-icon-wrap">
                  <Phone size={16} className="input-icon" />
                  <input type="tel" name="mobile" className="form-input input-with-icon" placeholder="10-digit number" value={form.mobile} onChange={handleChange} id="signup-mobile" />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input type="email" name="email" className="form-input input-with-icon" placeholder="you@example.com" value={form.email} onChange={handleChange} required id="signup-email" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  type={showPass ? "text" : "password"}
                  name="password"
                  className="form-input input-with-icon input-with-icon-right"
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  id="signup-password"
                />
                <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} id="signup-submit-btn">
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/signin" className="auth-link">Sign In</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default SignUp;
