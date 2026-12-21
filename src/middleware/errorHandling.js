const ApiError = require("../utils/ApiError");

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found ${req.method} ${req.originalUrl}`));
}

function errorHandling(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message;

  if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose: schema ke rules fail
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // MongoDB: duplicate key
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
  }

  // Baqi sab: hamari ghalti
  if (status === 500) {
    console.error(err);
    message = "Internal server error";
  }
  if (status === 500) console.error(err);
  res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandling };
