const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Activity = require("../models/Activity");
const { aiStatus } = require("../services/aiService");

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
  );
}

/** Token plus a flat profile, so the existing frontend can read response.data. */
function sessionPayload(user) {
  const profile = user.toPublicJSON();
  return {
    token: signToken(user),
    tokenType: "Bearer",
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
    user: profile,
    ...profile,
  };
}

function credentials(body = {}) {
  return {
    email: String(body.email || "").trim().toLowerCase(),
    password: String(body.password || ""),
  };
}

async function loginWithRole(req, res, role) {
  const { email, password } = credentials(req.body);
  if (!email || !password) {
    return res.status(400).json({ message: "Enter your email and password." });
  }

  const user = await User.findOne({ email }).select("+password");
  const valid = user && user.role === role ? await user.comparePassword(password) : false;

  if (!user || !valid) {
    // Same message for unknown email and wrong password.
    return res.status(401).json({
      message: role === "admin" ? "Invalid admin email or password." : "Invalid student email or password.",
    });
  }
  if (user.status === "inactive") {
    return res.status(403).json({ message: "This account is deactivated. Contact an administrator." });
  }

  user.lastLogin = new Date();
  user.lastActive = new Date();
  await user.save();

  return res.json(sessionPayload(user));
}

async function registerStudent(req, res) {
  const { email, password, name } = req.body;

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "An account with this email already exists." });
  }

  const user = await User.create({
    name: name.trim(),
    email: String(email).trim().toLowerCase(),
    password,
    role: "student", // never taken from the request body
    status: "active",
    course: String(req.body.course || "").trim(),
    university: String(req.body.university || "").trim(),
    graduationYear: req.body.graduationYear ? Number(req.body.graduationYear) : undefined,
    location: String(req.body.location || "").trim(),
    targetRole: String(req.body.targetRole || "").trim(),
    lastActive: new Date(),
  });

  await Activity.log({
    user: user._id,
    actor: user.name,
    action: "created an account",
    target: user.targetRole || "CareerAI student",
    type: "account",
  });

  return res.status(201).json(sessionPayload(user));
}

function studentLogin(req, res) {
  return loginWithRole(req, res, "student");
}

function adminLogin(req, res) {
  return loginWithRole(req, res, "admin");
}

async function me(req, res) {
  const user = await User.findById(req.user._id);
  return res.json({
    user: user.toPublicJSON(),
    ...user.toPublicJSON(),
    ai: aiStatus(),
  });
}

/** JWTs are stateless; the client discards the token. */
async function logout(req, res) {
  return res.json({ message: "Signed out." });
}

async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ message: "The current password is not correct." });
  }

  user.password = newPassword;
  await user.save();
  await Activity.log({
    user: user._id,
    actor: user.name,
    action: "changed their password",
    target: "Account security",
    type: "account",
  });

  return res.json({ message: "Password updated." });
}

module.exports = {
  registerStudent,
  studentLogin,
  adminLogin,
  me,
  logout,
  changePassword,
  sessionPayload,
};
