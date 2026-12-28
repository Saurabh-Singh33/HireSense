const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function configuredClientOrigin() {
  return new URL(process.env.CLIENT_URL || "http://localhost:5173").origin;
}

export function csrfProtection(req, res, next) {
  if (!unsafeMethods.has(req.method)) {
    return next();
  }

  const origin = req.get("origin");
  const csrfHeader = req.get("x-csrf-protection");

  if (origin !== configuredClientOrigin() || csrfHeader !== "1") {
    return res.status(403).json({
      status: "error",
      message: "Request origin could not be verified."
    });
  }

  return next();
}
