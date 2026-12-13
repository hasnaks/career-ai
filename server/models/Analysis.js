const mongoose = require("mongoose");
const { ANALYSIS_SOURCE } = require("../config/constants");

const analysisSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: "Resume" },
    role: { type: mongoose.Schema.Types.ObjectId, ref: "CareerRole" },
    fileName: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    targetRole: { type: String, default: "" },
    score: { type: Number, min: 0, max: 100, default: 0, index: true },
    scoreBand: { type: String, default: "" },
    summary: { type: String, default: "" },
    keywordMatch: {
      found: { type: Number, default: 0 },
      missing: { type: Number, default: 0 },
    },
    skills: [
      {
        _id: false,
        name: { type: String, required: true },
        level: { type: Number, min: 0, max: 100, default: 50 },
        category: { type: String, default: "Other" },
        required: { type: Boolean, default: false },
      },
    ],
    categoryScores: [{ _id: false, category: String, score: Number }],
    strengths: [{ _id: false, title: String, detail: String }],
    improvements: [{ _id: false, title: String, detail: String }],
    suggestions: [{ _id: false, title: String, detail: String, impact: String }],
    matchedSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    experience: {
      years: { type: Number, default: 0 },
      internships: { type: Number, default: 0 },
      projects: { type: Number, default: 0 },
      education: { type: String, default: "" },
    },
    analysisSource: { type: String, enum: Object.values(ANALYSIS_SOURCE), default: ANALYSIS_SOURCE.RULES },
    analysisNotice: { type: String, default: "" },
    status: { type: String, enum: ["completed", "failed"], default: "completed", index: true },
    error: { type: String, default: "" },
    analyzedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

analysisSchema.index({ user: 1, analyzedAt: -1 });
analysisSchema.index({ targetRole: 1 });
analysisSchema.index({ "skills.name": 1 });

analysisSchema.methods.toResultJSON = function toResultJSON() {
  return {
    id: this._id.toString(),
    analysisId: this._id.toString(),
    resumeId: this.resume ? this.resume.toString() : null,
    fileName: this.fileName,
    fileSize: this.fileSize,
    analyzedAt: this.analyzedAt,
    targetRole: this.targetRole,
    score: this.score,
    scoreBand: this.scoreBand,
    summary: this.summary,
    keywordMatch: {
      found: this.keywordMatch?.found || 0,
      missing: this.keywordMatch?.missing || 0,
    },
    skills: (this.skills || []).map((skill) => ({
      name: skill.name,
      level: skill.level,
      category: skill.category,
      required: skill.required,
    })),
    categoryScores: (this.categoryScores || []).map((item) => ({
      category: item.category,
      score: item.score,
    })),
    strengths: this.strengths || [],
    improvements: this.improvements || [],
    suggestions: this.suggestions || [],
    experience: this.experience || { years: 0, internships: 0, projects: 0, education: "" },
    analysisSource: this.analysisSource,
    analysisNotice: this.analysisNotice,
    status: this.status,
  };
};

module.exports = mongoose.model("Analysis", analysisSchema);
