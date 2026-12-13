const mongoose = require("mongoose");
const { ROLE_STATUSES } = require("../config/constants");

const careerRoleSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, "Slug may contain lowercase letters, numbers and hyphens"],
    },
    title: { type: String, required: [true, "Role title is required"], trim: true, maxlength: 100 },
    description: { type: String, default: "", maxlength: 600 },
    category: { type: String, default: "Web Development", trim: true },
    demand: { type: String, default: "Steady demand" },
    growth: { type: String, default: "" },
    salary: { type: String, default: "" },
    requiredSkills: [
      {
        _id: false,
        name: { type: String, required: true, trim: true },
        weight: { type: Number, min: 1, max: 100, default: 60 },
      },
    ],
    status: { type: String, enum: ROLE_STATUSES, default: "Published", index: true },
  },
  { timestamps: true }
);

careerRoleSchema.index({ status: 1, title: 1 });

careerRoleSchema.methods.toPublicJSON = function toPublicJSON(extra = {}) {
  return {
    id: this.slug,
    slug: this.slug,
    _id: this._id.toString(),
    title: this.title,
    description: this.description,
    category: this.category,
    demand: this.demand,
    growth: this.growth,
    salary: this.salary,
    requiredSkills: (this.requiredSkills || []).map((skill) => ({
      name: skill.name,
      weight: skill.weight,
    })),
    status: this.status,
    updatedAt: this.updatedAt,
    ...extra,
  };
};

module.exports = mongoose.model("CareerRole", careerRoleSchema);
