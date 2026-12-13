const mongoose = require("mongoose");
const { FEEDBACK_TYPES, FEEDBACK_STATUSES } = require("../config/constants");

const feedbackSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    studentName: { type: String, required: true, trim: true },
    studentEmail: { type: String, default: "", lowercase: true, trim: true },
    type: { type: String, enum: FEEDBACK_TYPES, default: "Feedback", index: true },
    rating: { type: Number, min: 1, max: 5 },
    category: { type: String, default: "General", trim: true },
    message: { type: String, required: [true, "Message is required"], trim: true, maxlength: 2000 },
    status: { type: String, enum: FEEDBACK_STATUSES, default: "Open", index: true },
    adminNote: { type: String, default: "", maxlength: 1000 },
    resolvedAt: { type: Date },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

feedbackSchema.index({ createdAt: -1 });

feedbackSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    student: this.studentName,
    studentEmail: this.studentEmail,
    type: this.type,
    rating: this.rating || 0,
    category: this.category,
    message: this.message,
    date: this.createdAt,
    status: this.status,
    adminNote: this.adminNote,
    resolvedAt: this.resolvedAt,
  };
};

module.exports = mongoose.model("Feedback", feedbackSchema);
