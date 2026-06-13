import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

/**
 * Protects routes that require authentication.
 * Optionally restricts to specific roles.
 * @param {string[]} roles - Allowed roles (e.g. ["owner"])
 */
const ProtectedRoute = ({ children, roles }) => {
  const { user, sessionLoading } = useSelector((s) => s.auth);

  if (sessionLoading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  }

  if (!user) return <Navigate to="/signin" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
