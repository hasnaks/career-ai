const mongoose = require("mongoose");
const { ROLE_STATUSES } = require("../config/constants");

const topicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    done: { type: Boolean, default: false },
    doneAt: { type: Date },
  },
  { _id: false }
);

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    type: { type: String, default: "" },
    duration: { type: String, default: "" },
    url: { type: String, default: "" },
  },
  { _id: false }
);

const phaseSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    duration: { type: String, default: "" },
    level: { type: String, default: "Core" },
    topics: { type: [topicSchema], default: [] },
    resources: { type: [resourceSchema], default: [] },
    project: {
      title: { type: String, default: "" },
      detail: { type: String, default: "" },
    },
  },
  { _id: false }
);

const roadmapSchema = new mongoose.Schema(
  {
    role: { type: mongoose.Schema.Types.ObjectId, ref: "CareerRole", required: true, index: true },
    roleSlug: { type: String, required: true, index: true },
    // null = shared template. A document with a user is that student's copy.
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    roleTitle: { type: String, required: true },
    totalWeeks: { type: Number, default: 0, min: 0 },
    summary: { type: String, default: "" },
    phases: { type: [phaseSchema], default: [] },
    status: { type: String, enum: ROLE_STATUSES, default: "Published", index: true },
  },
  { timestamps: true }
);

roadmapSchema.index({ roleSlug: 1, user: 1 }, { unique: true });

roadmapSchema.methods.toPublicJSON = function toPublicJSON() {
  const phases = (this.phases || []).map((phase) => ({
    id: phase.id,
    title: phase.title,
    description: phase.description,
    duration: phase.duration,
    level: phase.level,
    topics: (phase.topics || []).map((topic) => ({
      name: topic.name,
      done: Boolean(topic.done),
    })),
    resources: phase.resources || [],
    project: phase.project || { title: "", detail: "" },
  }));

  const topics = phases.flatMap((phase) => phase.topics);
  const completed = topics.filter((topic) => topic.done).length;
  return {
    id: this._id.toString(),
    roleId: this.roleSlug,
    role: this.roleTitle,
    totalWeeks: this.totalWeeks,
    summary: this.summary,
    phases,
    progress: topics.length ? Math.round((completed / topics.length) * 100) : 0,
    completedTopics: completed,
    totalTopics: topics.length,
    status: this.status,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model("Roadmap", roadmapSchema);
