export function notFoundHandler(req, res) {
  res.status(404).json({
    status: "error",
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(error, _req, res, _next) {
  const statusCode = Number.isInteger(error.statusCode) && error.statusCode >= 400 && error.statusCode < 600
    ? error.statusCode
    : 500;

  if (statusCode === 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    status: "error",
    message: statusCode === 500 ? "Internal server error." : error.message
  });
}
