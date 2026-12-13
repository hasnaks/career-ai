const jwt = require("jsonwebtoken");
const User = require("../models/User");

function readToken(req) {
  const header = req.headers.authorization || "";
  if (header.toLowerCase().startsWith("bearer ")) return header.slice(7).trim();
  if (req.headers["x-auth-token"]) return String(req.headers["x-auth-token"]).trim();
  return null;
}

/** Verify the JWT, load the user from the database and attach req.user. */
async function protect(req, res, next) {
  try {
    const token = readToken(req);
    if (!token) {
      return res.status(401).json({ message: "Authentication required. Please sign in." });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      const message =
        error.name === "TokenExpiredError"
          ? "Your session has expired. Please sign in again."
          : "Invalid or expired session. Please sign in again.";
      return res.status(401).json({ message });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ message: "This account no longer exists." });
    }
    if (user.status !== "active") {
      return res.status(403).json({ message: "This account is not active. Contact an administrator." });
    }

    req.user = user;
    req.token = token;
    req.auth = { id: user._id.toString(), role: user.role };

    // Throttle lastActive writes to once per five minutes.
    if (!user.lastActive || Date.now() - new Date(user.lastActive).getTime() > 5 * 60 * 1000) {
      User.updateOne({ _id: user._id }, { $set: { lastActive: new Date() } }).catch(() => {});
    }

    return next();
  } catch (error) {
    return next(error);
  }
}

/** Allow only one role. Use after protect(). */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required. Please sign in." });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission to do that." });
    }
    return next();
  };
}

module.exports = { protect, requireRole, readToken };
