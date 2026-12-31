export function notFoundHandler(req, res) {
  res.status(404).json({
    status: "error",
    message: "Route not found."
  });
}

export function errorHandler(error, _req, res, _next) {
  const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413
    : error.statusCode === 400 || error.status === 400 ? 400
    : error.statusCode === 401 ? 401
      : error.statusCode === 403 ? 403
        : error.statusCode === 404 ? 404
          : error.statusCode === 409 ? 409
            : error.statusCode === 413 || error.status === 413 ? 413
              : error.statusCode === 422 ? 422
                : error.statusCode === 502 ? 502
                  : error.statusCode === 503 ? 503
                  : 500;

  if (statusCode === 500) {
    console.error(error);
  }

  const response = {
    status: "error",
    message: statusCode === 500 ? "Internal server error."
      : statusCode === 413 ? "Request body is too large."
        : error.type === "entity.parse.failed" ? "Request body must contain valid JSON."
          : error.message
  };

  if (error.details) {
    response.errors = error.details;
  }

  res.status(statusCode).json(response);
}
