import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchUserOrders, cancelOrder } from "../../features/order/orderSlice";
import { Package, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import toast from "react-hot-toast";
import "./OrderHistory.css";

const STATUS_MAP = {
  pending: { label: "Pending", cls: "badge-warning" },
  confirmed: { label: "Confirmed", cls: "badge-info" },
  preparing: { label: "Preparing", cls: "badge-warning" },
  ready_for_pickup: { label: "Ready", cls: "badge-info" },
  out_for_delivery: { label: "Out for Delivery", cls: "badge-brand" },
  delivered: { label: "Delivered", cls: "badge-success" },
  cancelled: { label: "Cancelled", cls: "badge-error" },
};

const OrderHistory = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders, loading } = useSelector((s) => s.order);

  useEffect(() => { dispatch(fetchUserOrders()); }, []);

  const handleCancel = async (orderId, e) => {
    e.stopPropagation();
    const res = await dispatch(cancelOrder(orderId));
    if (cancelOrder.fulfilled.match(res)) toast.success("Order cancelled");
    else toast.error(res.payload || "Cannot cancel at this stage");
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="container page-padding">
      <h1 className="section-title">My Orders</h1>

      {orders.length === 0 ? (
        <div className="empty-state">
          <Package size={64} style={{ color: "var(--text-muted)" }} />
          <h3>No orders yet</h3>
          <p>Your order history will appear here</p>
          <button className="btn btn-primary btn-lg" style={{ marginTop: 20 }} onClick={() => navigate("/")}>
            Order Now
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const s = STATUS_MAP[order.status] || { label: order.status, cls: "badge-info" };
            return (
              <motion.div
                key={order._id}
                className="order-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => navigate(`/orders/${order._id}`)}
                id={`order-card-${order._id}`}
              >
                <div className="order-card-left">
                  <img
                    src={order.shop?.image || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=80"}
                    alt={order.shop?.name}
                    className="order-shop-img"
                  />
                  <div>
                    <div className="order-shop-name">{order.shop?.name}</div>
                    <div className="order-items-preview">
                      {order.items.slice(0, 2).map((i) => i.name).join(", ")}
                      {order.items.length > 2 && ` +${order.items.length - 2} more`}
                    </div>
                    <div className="order-meta">
                      <span>₹{order.totalPrice}</span>
                      <span>·</span>
                      <span>{order.items.length} item{order.items.length !== 1 ? "s" : ""}</span>
                      <span>·</span>
                      <span>{format(new Date(order.createdAt), "dd MMM, hh:mm a")}</span>
                    </div>
                  </div>
                </div>
                <div className="order-card-right">
                  <span className={`badge ${s.cls}`}>{s.label}</span>
                  {["pending", "confirmed"].includes(order.status) && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={(e) => handleCancel(order._id, e)}
                      id={`cancel-order-${order._id}`}
                    >
                      Cancel
                    </button>
                  )}
                  <ChevronRight size={18} style={{ color: "var(--text-muted)" }} />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
