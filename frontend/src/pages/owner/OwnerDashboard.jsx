import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useSelector } from "react-redux";
import { useSocket } from "../../hooks/useSocket";
import { Store, Package, TrendingUp, Clock, ChefHat } from "lucide-react";
import { motion } from "framer-motion";
import "./Owner.css";

const STATUS_MAP = {
  pending: { label: "Pending", cls: "badge-warning" },
  confirmed: { label: "Confirmed", cls: "badge-info" },
  preparing: { label: "Preparing", cls: "badge-warning" },
  ready_for_pickup: { label: "Ready", cls: "badge-info" },
  out_for_delivery: { label: "Out for Delivery", cls: "badge-brand" },
  delivered: { label: "Delivered", cls: "badge-success" },
  cancelled: { label: "Cancelled", cls: "badge-error" },
};

const NEXT_STATUS = {
  pending: "confirmed",
  confirmed: "preparing",
  preparing: "ready_for_pickup",
  ready_for_pickup: "out_for_delivery",
};

const OwnerDashboard = () => {
  const { user } = useSelector((s) => s.auth);
  const socket = useSocket();
  const [shop, setShop] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const shopRes = await api.get("/shop/my-shop");
      const s = shopRes.data.data;
      setShop(s);
      if (s) {
        const ordersRes = await api.get(`/order/shop/${s._id}`);
        setOrders(ordersRes.data.data);
      }
    } catch {
      setShop(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (!socket || !shop) return;
    socket.emit("join:shop", shop._id);
    socket.on("order:new", ({ order }) => {
      setOrders((prev) => [order, ...prev]);
    });
    return () => { socket.off("order:new"); };
  }, [socket, shop]);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await api.put(`/order/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => o._id === orderId ? { ...o, status } : o));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const todaysOrders = orders.filter((o) => {
    const created = new Date(o.createdAt);
    const now = new Date();
    return created.toDateString() === now.toDateString();
  });

  const todayRevenue = todaysOrders.filter((o) => o.isPaid).reduce((sum, o) => sum + o.totalPrice, 0);
  const pendingCount = orders.filter((o) => ["pending", "confirmed", "preparing"].includes(o.status)).length;

  return (
    <div className="container page-padding">
      <div className="owner-header">
        <div>
          <h1 className="section-title" style={{ margin: 0 }}>Owner Dashboard</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Welcome back, {user?.fullName?.split(" ")[0]}</p>
        </div>
        {!shop && (
          <Link to="/owner/shop" className="btn btn-primary">
            <Store size={16} /> Create Your Shop
          </Link>
        )}
      </div>

      {shop && (
        <>
          {/* Stats Cards */}
          <div className="stats-grid">
            {[
              { icon: Package, label: "Orders Today", value: todaysOrders.length, color: "#3B82F6" },
              { icon: TrendingUp, label: "Revenue Today", value: `₹${todayRevenue}`, color: "#22C55E" },
              { icon: Clock, label: "Pending Orders", value: pendingCount, color: "#F59E0B" },
              { icon: ChefHat, label: "Total Menu Items", value: shop.items?.length || 0, color: "#FF6B35" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                className="stat-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="stat-icon" style={{ background: `${stat.color}20`, color: stat.color }}>
                  <stat.icon size={22} />
                </div>
                <div>
                  <div className="stat-label">{stat.label}</div>
                  <div className="stat-value">{stat.value}</div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quick Links */}
          <div className="quick-links">
            <Link to="/owner/shop" className="btn btn-secondary"><Store size={16} /> Manage Shop</Link>
            <Link to="/owner/items" className="btn btn-secondary"><ChefHat size={16} /> Manage Menu</Link>
            <Link to="/owner/orders" className="btn btn-secondary"><Package size={16} /> All Orders</Link>
          </div>

          {/* Incoming Orders */}
          <h2 className="section-title" style={{ marginTop: 36 }}>Incoming Orders</h2>
          {orders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📦</div>
              <h3>No orders yet</h3>
              <p>Orders will appear here in real-time</p>
            </div>
          ) : (
            <div className="incoming-orders">
              {orders.filter(o => o.status !== "delivered" && o.status !== "cancelled").map((order) => {
                const s = STATUS_MAP[order.status];
                const next = NEXT_STATUS[order.status];
                return (
                  <div key={order._id} className="incoming-order-card">
                    <div className="io-header">
                      <div>
                        <span className="io-customer">{order.user?.fullName}</span>
                        <span className="io-phone"> · {order.user?.mobile}</span>
                      </div>
                      <span className={`badge ${s?.cls}`}>{s?.label}</span>
                    </div>
                    <div className="io-items">
                      {order.items.map((item, i) => (
                        <span key={i} className="io-item">{item.name} ×{item.quantity}</span>
                      ))}
                    </div>
                    <div className="io-footer">
                      <div>
                        <div className="io-address">{order.deliveryAddress}</div>
                        <div className="io-total">₹{order.totalPrice} · {order.isPaid ? "✅ Paid" : "⏳ Unpaid"}</div>
                      </div>
                      {next && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleStatusUpdate(order._id, next)}
                          id={`update-order-${order._id}`}
                        >
                          Mark {STATUS_MAP[next]?.label}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default OwnerDashboard;
