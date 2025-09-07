class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status || 500;
    this.details = details;
  }
}

const notFound = (req, res, next) => {
  next(new AppError(404, `Route ${req.originalUrl} not found`));
};

const errorHandler = (err, req, res, next) => {
  // Normalise error shape
  const status = err.status && Number.isInteger(err.status) ? err.status : 500;
  const payload = {
    error: true,
    message: err.message || "Internal Server Error",
  };
  if (process.env.NODE_ENV !== "production" && err.details)
    payload.details = err.details;
  if (process.env.NODE_ENV !== "production" && err.stack)
    payload.stack = err.stack;

  res.type("application/json").status(status).json(payload);
};

export { notFound, errorHandler, AppError };