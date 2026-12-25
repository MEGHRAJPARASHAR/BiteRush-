import React, { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Navigate } from "react-router-dom";
import { createOrder } from "../../features/order/orderSlice";
import { clearCartLocal } from "../../features/cart/cartSlice";
import api from "../../api/axios";
import { MapPin, CreditCard, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import "./Checkout.css";

const DELIVERY_FEE = 30;
const TAX_RATE = 0.05;

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart } = useSelector((s) => s.cart);
  const { loading } = useSelector((s) => s.order);
  const [address, setAddress] = useState("");
  const [paying, setPaying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState("address"); // address | paying | done
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  if (!cart || !cart.items?.length) {
    return <Navigate to="/cart" replace />;
  }

  const subtotal = cart.items.reduce((s, ci) => s + (ci.item?.price || 0) * ci.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + DELIVERY_FEE + tax;

  const handlePlaceOrder = async () => {
    if (!address.trim()) { toast.error("Please enter a delivery address"); return; }
    if (submitting) return;

    setSubmitting(true);

    // 1. Create order in DB
    const res = await dispatch(createOrder(address));
    if (!createOrder.fulfilled.match(res)) {
      toast.error(res.payload || "Failed to place order");
      setSubmitting(false);
      return;
    }
    const order = res.payload;

    // 2. Create Razorpay order
    setPaying(true);
    setStep("paying");
    try {
      const payRes = await api.post("/payment/create-razorpay-order", { orderId: order._id });
      const { razorpayOrderId, amount, currency, keyId } = payRes.data.data;

      if (typeof window.Razorpay !== "function") {
        toast.error("Payment gateway failed to load. Please refresh and try again.");
        setPaying(false);
        setSubmitting(false);
        setStep("address");
        return;
      }

      // 3. Open Razorpay modal
      const options = {
        key: keyId,
        amount,
        currency,
        name: "BiteRush",
        description: `Order #${order._id.slice(-6)}`,
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            await api.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: order._id,
            });
            dispatch(clearCartLocal());
            toast.success("Payment successful! Order placed.");
            setStep("done");
            setSubmitting(false);
            redirectTimerRef.current = setTimeout(() => navigate(`/orders/${order._id}`), 1500);
          } catch {
            toast.error("Payment verification failed. Contact support.");
            setSubmitting(false);
          }
        },
        prefill: {},
        theme: { color: "#FF6B35" },
        modal: {
          ondismiss: () => {
            setPaying(false);
            setSubmitting(false);
            setStep("address");
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.message || "Payment initiation failed");
      setPaying(false);
      setSubmitting(false);
      setStep("address");
    }
  };


  return (
    <div className="container page-padding">
      <h1 className="section-title">Checkout</h1>

      {step === "done" ? (
        <motion.div className="checkout-done" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <CheckCircle size={64} style={{ color: "var(--success)" }} />
          <h2>Order Placed!</h2>
          <p>Redirecting to tracking...</p>
        </motion.div>
      ) : (
        <div className="checkout-layout">
          {/* Left: Address */}
          <div className="checkout-main">
            <div className="checkout-section">
              <h3 className="checkout-section-title">
                <MapPin size={18} style={{ color: "var(--brand-from)" }} /> Delivery Address
              </h3>
              <textarea
                className="form-input address-textarea"
                placeholder="Enter your full delivery address (house no, street, landmark, city, state, pincode)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={4}
                required
                id="delivery-address-input"
              />
            </div>

            <div className="checkout-section">
              <h3 className="checkout-section-title">
                <CreditCard size={18} style={{ color: "var(--brand-from)" }} /> Payment
              </h3>
              <div className="payment-options">
                <div className="payment-option payment-option--active">
                  <span>💳</span>
                  <span>Pay via Razorpay (UPI, Card, NetBanking)</span>
                  <span className="recommended-tag">Recommended</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Summary */}
          <div className="cart-summary">
            <h3 className="summary-title">Order Summary</h3>
            <div className="checkout-items-list">
              {cart.items.map((ci) => (
                <div key={ci.item?._id || ci.item} className="checkout-item">
                  <span>{ci.item?.name || "Item"} × {ci.quantity}</span>
                  <span>₹{(ci.item?.price || 0) * ci.quantity}</span>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="summary-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
            <div className="summary-row"><span>Delivery</span><span>₹{DELIVERY_FEE}</span></div>
            <div className="summary-row"><span>Tax (5%)</span><span>₹{tax}</span></div>
            <div className="divider" />
            <div className="summary-row summary-total">
              <span>Total</span><span className="brand-text">₹{total}</span>
            </div>

            <button
              className="btn btn-primary btn-full btn-lg"
              style={{ marginTop: 20 }}
              onClick={handlePlaceOrder}
              disabled={loading || paying || submitting || !address.trim()}
              id="place-order-btn"
            >
              {submitting ? "Processing Order..." : paying ? "Opening Payment..." : `Pay ₹${total}`}
            </button>
            <p className="secure-text">🔒 Secured by Razorpay</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
