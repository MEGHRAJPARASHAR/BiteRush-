import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchOrderById, updateOrderStatusLocal } from "../../features/order/orderSlice";
import { useSocket } from "../../hooks/useSocket";
import { CheckCircle, Clock, Package, ChefHat, Truck, Home } from "lucide-react";
import { motion } from "framer-motion";
import "./OrderTracking.css";

const TIMELINE = [
  { status: "pending", label: "Order Placed", icon: Package, desc: "We've received your order" },
  { status: "confirmed", label: "Confirmed", icon: CheckCircle, desc: "Restaurant accepted your order" },
  { status: "preparing", label: "Preparing", icon: ChefHat, desc: "Chef is cooking your food" },
  { status: "ready_for_pickup", label: "Ready", icon: Clock, desc: "Order is ready for pickup" },
  { status: "out_for_delivery", label: "Out for Delivery", icon: Truck, desc: "Delivery partner is on the way" },
  { status: "delivered", label: "Delivered", icon: Home, desc: "Enjoy your meal! 🎉" },
];

const getStepIndex = (status) => TIMELINE.findIndex((t) => t.status === status);

const OrderTracking = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const socket = useSocket();
  const { currentOrder, loading } = useSelector((s) => s.order);

  useEffect(() => {
    dispatch(fetchOrderById(id));
  }, [id]);

  useEffect(() => {
    if (!socket || !id) return;
    socket.emit("join:order", id);

    socket.on("order:status_updated", ({ orderId, status }) => {
      if (orderId === id) {
        dispatch(updateOrderStatusLocal({ orderId, status }));
      }
    });

    return () => { socket.off("order:status_updated"); };
  }, [socket, id]);

  if (loading || !currentOrder) return <div className="page-loader"><div className="spinner" /></div>;

  const activeStep = getStepIndex(currentOrder.status);
  const isCancelled = currentOrder.status === "cancelled";

  return (
    <div className="container page-padding">
      <h1 className="section-title">Order Tracking</h1>
      <div className="order-id-tag">Order #{currentOrder._id.slice(-8).toUpperCase()}</div>

      <div className="tracking-layout">
        {/* Timeline */}
        <div className="tracking-timeline-wrap">
          {isCancelled ? (
            <div className="cancelled-banner">
              <span className="badge badge-error" style={{ fontSize: 16, padding: "8px 20px" }}>Order Cancelled</span>
            </div>
          ) : (
            <div className="tracking-timeline">
              {TIMELINE.map((step, i) => {
                const Icon = step.icon;
                const isCompleted = i <= activeStep;
                const isActive = i === activeStep;
                return (
                  <div key={step.status} className="timeline-item">
                    <div className="timeline-connector-wrap">
                      <motion.div
                        className={`timeline-dot ${isCompleted ? "timeline-dot--done" : ""} ${isActive ? "timeline-dot--active" : ""}`}
                        initial={false}
                        animate={isActive ? { scale: [1, 1.2, 1] } : {}}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                      >
                        <Icon size={16} />
                      </motion.div>
                      {i < TIMELINE.length - 1 && (
                        <div className={`timeline-line ${i < activeStep ? "timeline-line--done" : ""}`} />
                      )}
                    </div>
                    <div className="timeline-text">
                      <div className={`timeline-label ${isActive ? "timeline-label--active" : ""} ${isCompleted && !isActive ? "timeline-label--done" : ""}`}>
                        {step.label}
                      </div>
                      {isActive && <div className="timeline-desc">{step.desc}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Order Details Card */}
          <div className="tracking-details-card">
            <h3 className="tracking-details-title">Order Details</h3>
            <div className="tracking-items">
              {currentOrder.items.map((item, i) => (
                <div key={i} className="tracking-item-row">
                  <img src={item.image || ""} alt={item.name} className="tracking-item-img" />
                  <span className="tracking-item-name">{item.name}</span>
                  <span className="tracking-item-qty">× {item.quantity}</span>
                  <span className="tracking-item-price">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="tracking-address">
              <span style={{ color: "var(--text-muted)" }}>Delivery to:</span>
              <span>{currentOrder.deliveryAddress}</span>
            </div>
            <div className="tracking-total">
              <span>Total Paid</span>
              <span className="brand-text" style={{ fontWeight: 700, fontSize: 18 }}>
                ₹{currentOrder.totalPrice}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
