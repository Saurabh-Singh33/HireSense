export function requireRole(...allowedRoles) {
  if (allowedRoles.length === 0) {
    throw new Error("requireRole needs at least one allowed role.");
  }

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Authentication is required."
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: "error",
        message: "You do not have permission to access this resource."
      });
    }

    return next();
  };
}
