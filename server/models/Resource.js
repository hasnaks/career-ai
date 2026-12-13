const mongoose = require("mongoose");
const { ROLE_STATUSES } = require("../config/constants");

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Resource title is required"], trim: true },
    type: { type: String, default: "Guide", trim: true },
    duration: { type: String, default: "Self-paced", trim: true },
    skill: { type: String, default: "General", trim: true, index: true },
    url: { type: String, default: "" },
    status: { type: String, enum: ROLE_STATUSES, default: "Draft", index: true },
  },
  { timestamps: true }
);

resourceSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    title: this.title,
    type: this.type,
    duration: this.duration,
    skill: this.skill,
    url: this.url,
    status: this.status,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model("Resource", resourceSchema);
