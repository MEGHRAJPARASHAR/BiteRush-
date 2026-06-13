import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, updateCartItem } from "../../features/cart/cartSlice";
import { Plus, Minus, Leaf, Drumstick } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import "./ItemCard.css";

const ItemCard = ({ item }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { cart } = useSelector((s) => s.cart);

  const cartEntry = cart?.items?.find((ci) => {
    const id = typeof ci.item === "object" ? ci.item._id : ci.item;
    return id === item._id;
  });
  const quantity = cartEntry?.quantity || 0;

  const handleAdd = async () => {
    if (!user) { toast.error("Please sign in to add to cart"); return; }
    if (user.role !== "user") { toast.error("Only customers can add to cart"); return; }

    // Check if cart has items from a different shop
    if (cart?.shop && cart.shop._id !== item.shop && cart.shop !== item.shop) {
      toast.error("Clear your cart first — items from different restaurants can't be mixed", { duration: 4000 });
      return;
    }

    const result = await dispatch(addToCart({ itemId: item._id, quantity: 1 }));
    if (addToCart.fulfilled.match(result)) {
      toast.success(`${item.name} added to cart!`);
    } else {
      toast.error(result.payload || "Failed to add to cart");
    }
  };

  const handleChange = async (newQty) => {
    await dispatch(updateCartItem({ itemId: item._id, quantity: newQty }));
  };

  return (
    <div className={`item-card ${!item.isAvailable ? "item-card--unavailable" : ""}`} id={`item-${item._id}`}>
      <div className="item-card-info">
        <div className="item-card-header">
          <span className={`food-type-icon ${item.foodType === "veg" ? "veg" : "nonveg"}`}>
            {item.foodType === "veg" ? <Leaf size={10} /> : <Drumstick size={10} />}
          </span>
          <span className="item-category">{item.category}</span>
        </div>
        <h4 className="item-name">{item.name}</h4>
        {item.description && <p className="item-desc">{item.description}</p>}
        <div className="item-price">₹{item.price}</div>

        {!item.isAvailable ? (
          <span className="item-unavailable-tag">Currently Unavailable</span>
        ) : quantity === 0 ? (
          <motion.button
            className="btn btn-primary btn-sm add-btn"
            onClick={handleAdd}
            whileTap={{ scale: 0.95 }}
            id={`add-btn-${item._id}`}
          >
            <Plus size={14} /> Add
          </motion.button>
        ) : (
          <div className="quantity-stepper">
            <button className="qty-btn" onClick={() => handleChange(quantity - 1)}>
              <Minus size={14} />
            </button>
            <motion.span key={quantity} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="qty-count">
              {quantity}
            </motion.span>
            <button className="qty-btn qty-btn--add" onClick={() => handleChange(quantity + 1)}>
              <Plus size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="item-card-img-wrap">
        <img
          src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&auto=format&fit=crop"}
          alt={item.name}
          className="item-card-img"
          loading="lazy"
        />
      </div>
    </div>
  );
};

export default ItemCard;
