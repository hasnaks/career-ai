const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fileName: { type: String, required: true, trim: true },
    storedName: { type: String, required: true },
    filePath: { type: String, required: true },
    mimeType: { type: String, default: "application/pdf" },
    fileSize: { type: Number, required: true, min: 1 },
    text: { type: String, default: "", select: false },
    textLength: { type: Number, default: 0 },
    pages: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["uploaded", "analyzed", "failed"],
      default: "uploaded",
      index: true,
    },
    error: { type: String, default: "" },
  },
  { timestamps: true }
);

resumeSchema.index({ user: 1, createdAt: -1 });

resumeSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    resumeId: this._id.toString(),
    fileName: this.fileName,
    fileSize: this.fileSize,
    mimeType: this.mimeType,
    pages: this.pages,
    textLength: this.textLength,
    status: this.status,
    uploadedAt: this.createdAt,
  };
};

module.exports = mongoose.model("Resume", resumeSchema);
