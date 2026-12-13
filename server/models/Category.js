const mongoose = require("mongoose");
const { ROLE_STATUSES } = require("../config/constants");

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Category name is required"], trim: true, unique: true },
    description: { type: String, default: "" },
    status: { type: String, enum: ROLE_STATUSES, default: "Draft", index: true },
  },
  { timestamps: true }
);

categorySchema.methods.toPublicJSON = function toPublicJSON(roleCount = 0) {
  return {
    id: this._id.toString(),
    name: this.name,
    description: this.description,
    roles: roleCount,
    status: this.status,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model("Category", categorySchema);
