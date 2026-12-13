const mongoose = require("mongoose");
const { ACTIVITY_TYPES } = require("../config/constants");

// Append-only event log. It powers the admin activity feed and the counts that
// cannot be derived from other collections (for example recommendations).
const activitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    actor: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    target: { type: String, default: "", trim: true },
    type: { type: String, enum: ACTIVITY_TYPES, default: "account", index: true },
  },
  { timestamps: true }
);

activitySchema.index({ createdAt: -1 });

activitySchema.statics.log = function log(entry) {
  return this.create({
    user: entry.user || null,
    actor: entry.actor || "Unknown user",
    action: entry.action,
    target: entry.target || "",
    type: entry.type || "account",
  });
};

module.exports = mongoose.model("Activity", activitySchema);
