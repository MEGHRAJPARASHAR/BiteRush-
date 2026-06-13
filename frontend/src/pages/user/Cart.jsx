import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateCartItem, removeCartItem, clearCart } from "../../features/cart/cartSlice";
import { Trash2, Plus, Minus, ShoppingCart, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import "./Cart.css";

const DELIVERY_FEE = 30;
const TAX_RATE = 0.05;

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loading } = useSelector((s) => s.cart);

  if (!cart || cart.items?.length === 0) {
    return (
      <div className="container page-padding">
        <div className="empty-state">
          <ShoppingCart size={64} className="empty-state-icon" style={{ color: "var(--text-muted)" }} />
          <h3>Your cart is empty</h3>
          <p>Browse restaurants and add your favorite items</p>
          <button className="btn btn-primary btn-lg" style={{ marginTop: 20 }} onClick={() => navigate("/")}>
            Browse Restaurants
          </button>
        </div>
      </div>
    );
  }

  const subtotal = cart.items.reduce((sum, ci) => {
    const price = typeof ci.item === "object" ? ci.item.price : 0;
    return sum + price * ci.quantity;
  }, 0);

  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + DELIVERY_FEE + tax;

  const handleQtyChange = (itemId, qty) => {
    dispatch(updateCartItem({ itemId, quantity: qty }));
  };

  const handleRemove = (itemId) => {
    dispatch(removeCartItem(itemId));
    toast.success("Item removed");
  };

  const handleClearCart = async () => {
    await dispatch(clearCart());
    toast.success("Cart cleared");
  };

  return (
    <div className="container page-padding">
      <div className="cart-page-header">
        <button className="back-icon-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>
        <h1 className="section-title" style={{ margin: 0 }}>Your Cart</h1>
        <button className="btn btn-ghost btn-sm" onClick={handleClearCart} id="clear-cart-btn">
          <Trash2 size={14} /> Clear All
        </button>
      </div>

      {cart.shop && (
        <div className="cart-shop-info">
          <img src={cart.shop.image || ""} alt={cart.shop.name} className="cart-shop-img" />
          <div>
            <div className="cart-shop-name">{cart.shop.name}</div>
            <div className="cart-shop-city">{cart.shop.city}</div>
          </div>
        </div>
      )}

      <div className="cart-layout">
        {/* Items */}
        <div className="cart-items">
          <AnimatePresence>
            {cart.items.map((ci) => {
              const item = ci.item;
              const itemId = typeof item === "object" ? item._id : item;
              const name = typeof item === "object" ? item.name : "Item";
              const price = typeof item === "object" ? item.price : 0;
              const image = typeof item === "object" ? item.image : "";

              return (
                <motion.div
                  key={itemId}
                  className="cart-item-row"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0, x: -40 }}
                  layout
                >
                  <img src={image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100"} alt={name} className="cart-item-img" />
                  <div className="cart-item-info">
                    <div className="cart-item-name">{name}</div>
                    <div className="cart-item-price">₹{price} each</div>
                  </div>
                  <div className="cart-item-actions">
                    <div className="quantity-stepper">
                      <button className="qty-btn" onClick={() => handleQtyChange(itemId, ci.quantity - 1)}>
                        <Minus size={13} />
                      </button>
                      <span className="qty-count">{ci.quantity}</span>
                      <button className="qty-btn qty-btn--add" onClick={() => handleQtyChange(itemId, ci.quantity + 1)}>
                        <Plus size={13} />
                      </button>
                    </div>
                    <span className="cart-item-subtotal">₹{price * ci.quantity}</span>
                    <button className="remove-btn" onClick={() => handleRemove(itemId)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div className="cart-summary">
          <h3 className="summary-title">Order Summary</h3>
          <div className="summary-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
          <div className="summary-row"><span>Delivery Fee</span><span>₹{DELIVERY_FEE}</span></div>
          <div className="summary-row"><span>GST (5%)</span><span>₹{tax}</span></div>
          <div className="divider" />
          <div className="summary-row summary-total">
            <span>Total</span><span className="brand-text">₹{total}</span>
          </div>
          <button
            className="btn btn-primary btn-full btn-lg"
            style={{ marginTop: 20 }}
            onClick={() => navigate("/checkout")}
            disabled={loading}
            id="proceed-to-checkout-btn"
          >
            Proceed to Checkout →
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
