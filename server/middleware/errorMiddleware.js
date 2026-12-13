const multer = require("multer");

/** Wrap async controllers so rejected promises reach the error handler. */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  let status = error.status || error.statusCode || 500;
  let message = error.message || "Something went wrong.";
  let details;

  if (error.name === "ValidationError") {
    status = 422;
    details = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    message = "The submitted data is not valid.";
  } else if (error.name === "CastError") {
    status = 400;
    message = `Invalid value for ${error.path}.`;
  } else if (error.code === 11000) {
    status = 409;
    const field = Object.keys(error.keyValue || {})[0] || "field";
    message = `That ${field} is already in use.`;
  } else if (error instanceof multer.MulterError) {
    status = 400;
    message =
      error.code === "LIMIT_FILE_SIZE"
        ? "That file is too large. Upload a smaller PDF."
        : "The file upload failed. Check the file and try again.";
  } else if (error.type === "entity.parse.failed") {
    status = 400;
    message = "The request body is not valid JSON.";
  }

  if (status >= 500) {
    console.error("[error]", error);
    if (process.env.NODE_ENV === "production") message = "Something went wrong.";
  }

  res.status(status).json({
    message,
    ...(details ? { errors: details } : {}),
  });
}

module.exports = { asyncHandler, notFound, errorHandler };
