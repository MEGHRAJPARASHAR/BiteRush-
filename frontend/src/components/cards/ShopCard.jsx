import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Star, Clock, MapPin } from "lucide-react";
import "./ShopCard.css";

const ShopCard = ({ shop }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      className="shop-card"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={() => navigate(`/shop/${shop._id}`)}
      id={`shop-card-${shop._id}`}
    >
      <div className="shop-card-img-wrap">
        <img
          src={shop.image || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop"}
          alt={shop.name}
          className="shop-card-img"
          loading="lazy"
        />
        <div className="shop-card-overlay" />
        {!shop.isOpen && (
          <div className="shop-closed-badge">Closed</div>
        )}
        {shop.cuisineTypes?.length > 0 && (
          <div className="shop-cuisine-tag">{shop.cuisineTypes[0]}</div>
        )}
      </div>

      <div className="shop-card-body">
        <h3 className="shop-card-name">{shop.name}</h3>
        <p className="shop-card-desc">{shop.description || "Delicious food awaits!"}</p>

        <div className="shop-card-meta">
          <span className="shop-meta-item">
            <Star size={13} className="star-icon" fill="currentColor" />
            {shop.avgRating?.toFixed(1) || "New"}
            {shop.totalRatings > 0 && <span className="meta-sub">({shop.totalRatings})</span>}
          </span>
          <span className="meta-dot">·</span>
          <span className="shop-meta-item">
            <Clock size={13} />
            {shop.deliveryTime || 30} min
          </span>
          <span className="meta-dot">·</span>
          <span className="shop-meta-item">
            <MapPin size={13} />
            {shop.city}
          </span>
        </div>

        {shop.minOrderAmount > 0 && (
          <div className="min-order">Min order: ₹{shop.minOrderAmount}</div>
        )}
      </div>
    </motion.div>
  );
};

export default ShopCard;
