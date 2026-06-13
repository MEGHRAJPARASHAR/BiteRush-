import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signIn, clearError } from "../../features/auth/authSlice";
import { fetchCart } from "../../features/cart/cartSlice";
import { ChefHat, Eye, EyeOff, Mail, Lock } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import "./Auth.css";

const SignIn = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);

  useEffect(() => { if (user) navigate("/"); }, [user]);
  useEffect(() => { dispatch(clearError()); }, []);
  useEffect(() => { if (error) toast.error(error); }, [error]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(signIn(form));
    if (signIn.fulfilled.match(res)) {
      dispatch(fetchCart());
      toast.success("Welcome back! 🍔");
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
          <p className="auth-brand-tagline">Fast Food. Faster Delivery.</p>
        </div>
        <div className="auth-food-emojis">
          {"🍕 🍔 🍜 🍣 🌮 🍰 🥗 🍱 🍛 🍟".split(" ").map((e, i) => (
            <motion.span
              key={i}
              className="food-emoji"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 2.5 + i * 0.2, repeat: Infinity, delay: i * 0.1 }}
            >
              {e}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="auth-right">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-sub">Sign in to continue ordering</p>

          {/* Google OAuth */}
          <a href="/api/auth/google" className="google-btn" id="google-signin-btn">
            <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/><path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/><path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/><path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/></svg>
            Continue with Google
          </a>

          <div className="auth-divider"><span>or</span></div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  type="email"
                  name="email"
                  className="form-input input-with-icon"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  id="signin-email"
                />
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
                  placeholder="Your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  id="signin-password"
                />
                <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <div style={{ textAlign: "right", marginTop: 6 }}>
                <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} id="signin-submit-btn">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/signup" className="auth-link">Sign Up</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default SignIn;
