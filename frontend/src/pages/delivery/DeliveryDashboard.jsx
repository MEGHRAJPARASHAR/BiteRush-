import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useSocket } from "../../hooks/useSocket";
import { Truck, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import "./Delivery.css";

const DeliveryDashboard = () => {
  const socket = useSocket();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/delivery/my-orders");
        setOrders(res.data.data);
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await api.put(`/delivery/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => o._id === orderId ? { ...o, status } : o));
      toast.success(`Marked as ${status === "out_for_delivery" ? "Picked Up" : "Delivered"}`);
    } catch (err) { toast.error(err.message); }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const active = orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled");
  const done = orders.filter((o) => o.status === "delivered");

  return (
    <div className="container page-padding">
      <h1 className="section-title"><Truck size={24} style={{ verticalAlign: "middle", color: "var(--brand-from)" }} /> My Deliveries</h1>

      {active.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">🛵</div>
          <h3>No active deliveries</h3>
          <p>Assigned orders will appear here</p>
        </div>
      )}

      {active.length > 0 && (
        <>
          <h2 className="section-title" style={{ fontSize: 16, marginBottom: 12 }}>Active ({active.length})</h2>
          <div className="delivery-list">
            {active.map((order) => (
              <motion.div key={order._id} className="delivery-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} id={`delivery-card-${order._id}`}>
                <div className="delivery-header">
                  <div>
                    <div className="delivery-customer">{order.user?.fullName}</div>
                    <div className="delivery-phone">{order.user?.mobile}</div>
                  </div>
                  <span className={`badge ${order.status === "ready_for_pickup" ? "badge-info" : "badge-brand"}`}>
                    {order.status === "ready_for_pickup" ? "Ready to Pick" : "Out for Delivery"}
                  </span>
                </div>
                <div className="delivery-shop">
                  📍 Pick up from: <strong>{order.shop?.name}</strong> — {order.shop?.address}
                </div>
                <div className="delivery-address">🏠 Deliver to: {order.deliveryAddress}</div>
                <div className="delivery-items">
                  {order.items.map((i, idx) => (
                    <span key={idx} className="io-item">{i.name} ×{i.quantity}</span>
                  ))}
                </div>
                <div className="delivery-footer">
                  <span className="delivery-total">₹{order.totalPrice} · {order.isPaid ? "✅ Paid" : "⏳ Collect COD"}</span>
                  <div style={{ display: "flex", gap: 8 }}>
                    {order.status === "ready_for_pickup" && (
                      <button className="btn btn-secondary btn-sm" onClick={() => handleStatusUpdate(order._id, "out_for_delivery")} id={`pickup-${order._id}`}>
                        <Truck size={14} /> Mark Picked Up
                      </button>
                    )}
                    {order.status === "out_for_delivery" && (
                      <button className="btn btn-primary btn-sm" onClick={() => handleStatusUpdate(order._id, "delivered")} id={`delivered-${order._id}`}>
                        <CheckCircle size={14} /> Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {done.length > 0 && (
        <>
          <h2 className="section-title" style={{ fontSize: 16, margin: "32px 0 12px" }}>Completed ({done.length})</h2>
          <div className="delivery-list" style={{ opacity: 0.6 }}>
            {done.slice(0, 5).map((order) => (
              <div key={order._id} className="delivery-card delivery-card--done">
                <div className="delivery-customer">{order.user?.fullName} · <span style={{ color: "var(--success)" }}>Delivered ✓</span></div>
                <div className="delivery-address">{order.deliveryAddress}</div>
                <div className="delivery-total">₹{order.totalPrice}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default DeliveryDashboard;
