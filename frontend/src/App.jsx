import React, { useEffect, lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchMe } from "./features/auth/authSlice";
import Navbar from "./components/layout/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { Toaster } from "react-hot-toast";

// Lazy load pages
const Home = lazy(() => import("./pages/user/Home"));
const ShopDetail = lazy(() => import("./pages/user/ShopDetail"));
const Cart = lazy(() => import("./pages/user/Cart"));
const Checkout = lazy(() => import("./pages/user/Checkout"));
const OrderHistory = lazy(() => import("./pages/user/OrderHistory"));
const OrderTracking = lazy(() => import("./pages/user/OrderTracking"));
const SignIn = lazy(() => import("./pages/auth/SignIn"));
const SignUp = lazy(() => import("./pages/auth/SignUp"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const OwnerDashboard = lazy(() => import("./pages/owner/OwnerDashboard"));
const ManageShop = lazy(() => import("./pages/owner/ManageShop"));
const ManageItems = lazy(() => import("./pages/owner/ManageItems"));
const DeliveryDashboard = lazy(() => import("./pages/delivery/DeliveryDashboard"));

const PageLoader = () => (
  <div className="page-loader">
    <div className="spinner" />
  </div>
);

const App = () => {
  const dispatch = useDispatch();
  const { sessionLoading } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchMe());
  }, []);

  if (sessionLoading) return <PageLoader />;

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#1a1a1a",
            color: "#f5f5f5",
            border: "1px solid #262626",
            borderRadius: "10px",
          },
          success: { iconTheme: { primary: "#FF6B35", secondary: "#fff" } },
        }}
      />
      <Navbar />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Customer */}
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/shop/:id" element={<ProtectedRoute><ShopDetail /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute roles={["user"]}><Cart /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute roles={["user"]}><Checkout /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute roles={["user"]}><OrderHistory /></ProtectedRoute>} />
          <Route path="/orders/:id" element={<ProtectedRoute roles={["user"]}><OrderTracking /></ProtectedRoute>} />

          {/* Owner */}
          <Route path="/owner/dashboard" element={<ProtectedRoute roles={["owner"]}><OwnerDashboard /></ProtectedRoute>} />
          <Route path="/owner/shop" element={<ProtectedRoute roles={["owner"]}><ManageShop /></ProtectedRoute>} />
          <Route path="/owner/items" element={<ProtectedRoute roles={["owner"]}><ManageItems /></ProtectedRoute>} />

          {/* Delivery Boy */}
          <Route path="/delivery" element={<ProtectedRoute roles={["deliveryBoy"]}><DeliveryDashboard /></ProtectedRoute>} />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
};

export default App;
