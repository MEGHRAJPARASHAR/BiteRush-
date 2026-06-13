/**
 * Role-based access control middleware
 * @param {...string} roles - Allowed roles (e.g. "owner", "user", "deliveryBoy")
 */
const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized: Not authenticated" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: This action requires one of the following roles: ${roles.join(", ")}`,
      });
    }
    next();
  };
};

module.exports = checkRole;
