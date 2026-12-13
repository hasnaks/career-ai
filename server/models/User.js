const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { USER_STATUSES } = require("../config/constants");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    role: { type: String, enum: ["student", "admin"], default: "student", required: true },
    status: { type: String, enum: USER_STATUSES, default: "active", index: true },
    course: { type: String, trim: true, default: "" },
    university: { type: String, trim: true, default: "" },
    graduationYear: { type: Number, min: 2000, max: 2100 },
    location: { type: String, trim: true, default: "" },
    targetRole: { type: String, trim: true, default: "" },
    department: { type: String, trim: true, default: "" },
    lastLogin: { type: Date },
    lastActive: { type: Date, default: Date.now, index: true },
    notifications: {
      newStudents: { type: Boolean, default: true },
      issues: { type: Boolean, default: true },
      weeklyReport: { type: Boolean, default: true },
      productUpdates: { type: Boolean, default: false },
    },
    security: {
      twoFactor: { type: Boolean, default: false },
      loginAlerts: { type: Boolean, default: true },
      sessionTimeout: { type: String, default: "8 hours" },
    },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, createdAt: -1 });

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toPublicJSON = function toPublicJSON() {
  const name = this.name || "";
  return {
    id: this._id.toString(),
    name,
    firstName: name.split(" ")[0] || "",
    email: this.email,
    role: this.role,
    status: this.status,
    course: this.course,
    university: this.university,
    graduationYear: this.graduationYear,
    location: this.location,
    targetRole: this.targetRole,
    department: this.department,
    initials: name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    lastLogin: this.lastLogin,
    lastActive: this.lastActive,
    notifications: this.notifications,
    security: this.security,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema);
