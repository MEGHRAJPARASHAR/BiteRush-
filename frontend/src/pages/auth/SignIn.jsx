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
