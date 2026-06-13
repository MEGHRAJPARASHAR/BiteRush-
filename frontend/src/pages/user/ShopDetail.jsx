import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../api/axios";
import ItemCard from "../../components/cards/ItemCard";
import { Star, Clock, MapPin, ChevronLeft, Leaf, Drumstick } from "lucide-react";
import { motion } from "framer-motion";
import "./ShopDetail.css";

const FILTER_TYPES = ["All", "Veg", "Non-Veg"];

const ShopDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart } = useSelector((s) => s.cart);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [foodType, setFoodType] = useState("All");

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const res = await api.get(`/shop/${id}`);
        setShop(res.data.data);
      } catch {
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchShop();
  }, [id]);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!shop) return null;

  const categories = ["All", ...new Set(shop.items?.map((i) => i.category) || [])];

  const filteredItems = shop.items?.filter((item) => {
    const catMatch = activeCategory === "All" || item.category === activeCategory;
    const typeMatch =
      foodType === "All" ||
      (foodType === "Veg" && item.foodType === "veg") ||
      (foodType === "Non-Veg" && item.foodType === "non-veg");
    return catMatch && typeMatch;
  });

  const cartTotal = cart?.items?.reduce((sum, ci) => {
    const price = typeof ci.item === "object" ? ci.item.price : 0;
    return sum + price * ci.quantity;
  }, 0) || 0;

  const cartCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  return (
    <div className="shop-detail-page">
      {/* Banner */}
      <div className="shop-banner">
        <img
          src={shop.image || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop"}
          alt={shop.name}
          className="shop-banner-img"
        />
        <div className="shop-banner-overlay" />
        <div className="container shop-banner-content">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ChevronLeft size={20} /> Back
          </button>
          <div className="shop-banner-info">
            <h1 className="shop-banner-name">{shop.name}</h1>
            <p className="shop-banner-desc">{shop.description}</p>
            <div className="shop-banner-meta">
              <span className="meta-pill">
                <Star size={13} fill="#FBBF24" color="#FBBF24" />
                {shop.avgRating?.toFixed(1) || "New"} ({shop.totalRatings} ratings)
              </span>
              <span className="meta-pill">
                <Clock size={13} /> {shop.deliveryTime} min
              </span>
              <span className="meta-pill">
                <MapPin size={13} /> {shop.city}, {shop.state}
              </span>
              {!shop.isOpen && <span className="closed-pill">Currently Closed</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container shop-content">
        <div className="shop-main">
          {/* Filters */}
          <div className="menu-filters">
            <div className="type-filters">
              {FILTER_TYPES.map((t) => (
                <button
                  key={t}
                  className={`type-chip ${foodType === t ? "type-chip--active" : ""}`}
                  onClick={() => setFoodType(t)}
                >
                  {t === "Veg" && <Leaf size={11} />}
                  {t === "Non-Veg" && <Drumstick size={11} />}
                  {t}
                </button>
              ))}
            </div>
            <div className="category-chips">
              {categories.map((c) => (
                <button
                  key={c}
                  className={`cuisine-chip ${activeCategory === c ? "cuisine-chip--active" : ""}`}
                  onClick={() => setActiveCategory(c)}
                  id={`cat-chip-${c.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Items */}
          {filteredItems?.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🍽️</div>
              <h3>No items in this category</h3>
              <p>Try another filter</p>
            </div>
          ) : (
            <motion.div
              className="items-list"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
            >
              {filteredItems?.map((item) => (
                <motion.div
                  key={item._id}
                  variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
                >
                  <ItemCard item={item} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Floating Cart Bar */}
      {cartCount > 0 && cart?.shop?._id === shop._id && (
        <motion.div
          className="cart-bar"
          initial={{ y: 80 }}
          animate={{ y: 0 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <div className="cart-bar-info">
            <span className="cart-bar-count">{cartCount} item{cartCount !== 1 ? "s" : ""}</span>
            <span className="cart-bar-total">₹{cartTotal}</span>
          </div>
          <button className="btn btn-primary" onClick={() => navigate("/cart")} id="view-cart-btn">
            View Cart →
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default ShopDetail;
