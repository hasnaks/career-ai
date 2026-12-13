const { protect, requireRole } = require("./authMiddleware");

/**
 * Every admin route is protected by both steps:
 * 1. a valid JWT that resolves to a user in the database,
 * 2. that user's role read from the database being "admin".
 * The frontend role value is never trusted.
 */
const adminOnly = [protect, requireRole("admin")];

module.exports = { adminOnly };
