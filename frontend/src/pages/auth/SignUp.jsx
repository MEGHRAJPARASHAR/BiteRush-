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
