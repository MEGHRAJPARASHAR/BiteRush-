import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logOut } from "../../features/auth/authSlice";
import { clearCartLocal } from "../../features/cart/cartSlice";
import { ShoppingCart, User, Menu, X, ChefHat, LogOut, Package, Store, Truck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import "./Navbar.css";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { cart } = useSelector((s) => s.cart);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const cartCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  const handleLogout = async () => {
    await dispatch(logOut());
    dispatch(clearCartLocal());
    toast.success("Logged out successfully");
    navigate("/signin");
    setProfileOpen(false);
  };

  const getRoleBadge = () => {
    const map = { owner: "Owner", deliveryBoy: "Delivery", user: "Customer" };
    return map[user?.role] || "";
  };

  const navLinks = user?.role === "owner"
    ? [
        { to: "/owner/dashboard", label: "Dashboard" },
        { to: "/owner/shop", label: "My Shop" },
        { to: "/owner/items", label: "Menu" },
        { to: "/owner/orders", label: "Orders" },
      ]
    : user?.role === "deliveryBoy"
    ? [{ to: "/delivery", label: "My Deliveries" }]
    : [
        { to: "/", label: "Home" },
        { to: "/orders", label: "My Orders" },
      ];

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <ChefHat size={28} className="logo-icon" />
          <span className="logo-text">Bite<span className="logo-accent">Rush</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="navbar-links hide-mobile">
          {navLinks.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-link ${isActive ? "nav-link--active" : ""}`}>
              {l.label}
            </NavLink>
          ))}
        </div>

        {/* Right Actions */}
        <div className="navbar-actions">
          {user?.role === "user" && (
            <Link to="/cart" className="cart-btn" id="navbar-cart-btn">
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className="cart-badge"
                >
                  {cartCount}
                </motion.span>
              )}
            </Link>
          )}

          {user ? (
            <div className="profile-wrapper">
              <button className="profile-btn" onClick={() => setProfileOpen(!profileOpen)} id="navbar-profile-btn">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.fullName} className="avatar-img" />
                ) : (
                  <div className="avatar-fallback">{user.fullName?.[0]?.toUpperCase()}</div>
                )}
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    className="profile-dropdown"
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div className="dropdown-header">
                      <div className="dropdown-name">{user.fullName}</div>
                      <div className="dropdown-role">{getRoleBadge()}</div>
                    </div>
                    <div className="divider" />
                    <Link to="/profile" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                      <User size={15} /> Profile
                    </Link>
                    {user.role === "user" && (
                      <Link to="/orders" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                        <Package size={15} /> Orders
                      </Link>
                    )}
                    {user.role === "owner" && (
                      <Link to="/owner/dashboard" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                        <Store size={15} /> Dashboard
                      </Link>
                    )}
                    {user.role === "deliveryBoy" && (
                      <Link to="/delivery" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                        <Truck size={15} /> Deliveries
                      </Link>
                    )}
                    <div className="divider" />
                    <button className="dropdown-item dropdown-item--danger" onClick={handleLogout}>
                      <LogOut size={15} /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="auth-btns hide-mobile">
              <Link to="/signin" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button className="mobile-menu-btn hide-desktop" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            {navLinks.map((l) => (
              <NavLink key={l.to} to={l.to} className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            {!user && (
              <>
                <Link to="/signin" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>Sign In</Link>
                <Link to="/signup" className="btn btn-primary btn-full" onClick={() => setMobileOpen(false)}>Sign Up</Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop for closing dropdowns */}
      {profileOpen && <div className="nav-backdrop" onClick={() => setProfileOpen(false)} />}
    </nav>
  );
};

export default Navbar;
