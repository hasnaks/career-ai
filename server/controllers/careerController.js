const mongoose = require("mongoose");
const CareerRole = require("../models/CareerRole");
const Roadmap = require("../models/Roadmap");
const Analysis = require("../models/Analysis");
const Activity = require("../models/Activity");
const Resource = require("../models/Resource");
const { rankRoles, matchRole, normalizeSkillList } = require("../services/matchingService");
const { buildRoadmap, personalize } = require("../services/roadmapService");

async function latestStudentSkills(userId) {
  const latest = await Analysis.findOne({ user: userId, status: "completed" }).sort({ analyzedAt: -1 });
  return latest ? latest.skills.map((skill) => ({ name: skill.name, level: skill.level, category: skill.category })) : [];
}

async function listPublishedRoles() {
  const roles = await CareerRole.find({ status: "Published" }).sort({ title: 1 });
  return roles.map((role) => role.toPublicJSON());
}

async function getRoles(req, res) {
  const roles = await listPublishedRoles();
  return res.json({ roles, total: roles.length });
}

async function recommend(req, res) {
  const bodySkills = normalizeSkillList(req.body.skills || []);
  const skills = bodySkills.length ? bodySkills : await latestStudentSkills(req.user._id);

  const roles = await listPublishedRoles();
  if (!roles.length) return res.status(503).json({ message: "No career roles are available yet." });

  const recommendations = rankRoles(roles, skills);

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: "requested career recommendations",
    target: recommendations[0]?.title || "Career recommendations",
    type: "recommendation",
  });

  return res.json({
    recommendations,
    skillsUsed: skills,
    generatedAt: new Date().toISOString(),
    method: "weighted-skill-match",
    notice:
      "Matches compare your skill list with each role's required skills, weighted by role importance. They are indicative only.",
  });
}

async function getRole(req, res) {
  const role = await CareerRole.findOne({ slug: req.params.roleId });
  if (!role) return res.status(404).json({ message: "Career role not found." });

  const skills = await latestStudentSkills(req.user._id);
  const result = matchRole(role, skills);
  return res.json({ role: role.toPublicJSON(), skills, ...result });
}

async function buildOrGetTemplate(role, missingSkills = [], missingDetails = []) {
  let template = await Roadmap.findOne({ roleSlug: role.slug, user: null });
  if (template) return template;

  const resources = await Resource.find({ status: "Published" });
  const generated = buildRoadmap({ role: role.toPublicJSON(), missingSkills, missingDetails, resources });
  return Roadmap.create({
    role: role._id,
    roleSlug: role.slug,
    user: null,
    roleTitle: generated.role,
    totalWeeks: generated.totalWeeks,
    summary: generated.summary,
    phases: generated.phases.map((phase) => ({
      ...phase,
      topics: phase.topics.map((topic) => ({ name: topic.name, done: false })),
      resources: phase.topics.map((topic) => topic.resource?.resource).filter(Boolean),
    })),
    status: "Published",
  });
}

/** Load, or create, this student's personal copy of a role roadmap. */
async function personalRoadmap({ role, userId }) {
  let roadmap = await Roadmap.findOne({ roleSlug: role.slug, user: userId });
  if (roadmap) return roadmap;

  const latest = await Analysis.findOne({ user: userId, status: "completed" }).sort({ analyzedAt: -1 });
  const missingDetails = latest ? matchRole(role, latest.skills).missingDetails : [];
  const missingSkills = missingDetails.map((item) => item.name);

  const template = await buildOrGetTemplate(role, missingSkills, missingDetails);
  const copy = personalize(template);

  roadmap = await Roadmap.create({
    role: role._id,
    roleSlug: role.slug,
    user: userId,
    roleTitle: copy.roleTitle,
    totalWeeks: copy.totalWeeks,
    summary: copy.summary,
    phases: copy.phases,
    status: "Published",
  });

  return roadmap;
}

async function getRoadmap(req, res) {
  const role = await CareerRole.findOne({ slug: req.params.roleId });
  if (!role) return res.status(404).json({ message: "Career role not found." });

  const roadmap = await personalRoadmap({ role, userId: req.user._id });
  return res.json(roadmap.toPublicJSON());
}

/**
 * PATCH /api/career/roadmap/:roleId/progress
 * Body: { phaseId, topicName, done }
 * Also accepts { topics: [{ phaseId, topicName, done }] }.
 */
async function updateProgress(req, res) {
  const role = await CareerRole.findOne({ slug: req.params.roleId });
  if (!role) return res.status(404).json({ message: "Career role not found." });

  const roadmap = await personalRoadmap({ role, userId: req.user._id });

  const updates = Array.isArray(req.body.topics)
    ? req.body.topics
    : [{ phaseId: req.body.phaseId, topicName: req.body.topicName, done: req.body.done }];

  if (!updates.length) {
    return res.status(400).json({ message: "Provide at least one topic to update." });
  }

  const notFound = [];
  for (const update of updates) {
    const phase = roadmap.phases.find((item) => item.id === update.phaseId);
    const topic = phase?.topics.find((item) => item.name === update.topicName);
    if (!topic) {
      notFound.push(`${update.phaseId}/${update.topicName}`);
      continue;
    }
    topic.done = Boolean(update.done);
    topic.doneAt = topic.done ? new Date() : undefined;
  }

  if (notFound.length === updates.length) {
    return res.status(404).json({ message: "Those roadmap topics were not found." });
  }

  roadmap.markModified("phases");
  await roadmap.save();

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: "updated roadmap progress",
    target: role.title,
    type: "skills",
  });

  return res.json(roadmap.toPublicJSON());
}

/** GET /api/results/:id — an analysis, or a roadmap through "roadmap-<slug>". */
async function getResult(req, res) {
  const { id } = req.params;

  if (id.startsWith("roadmap-")) {
    const role = await CareerRole.findOne({ slug: id.slice("roadmap-".length) });
    if (!role) return res.status(404).json({ message: "Roadmap not found." });
    const roadmap = await personalRoadmap({ role, userId: req.user._id });
    return res.json(roadmap.toPublicJSON());
  }

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid result id." });
  }

  const analysis = await Analysis.findById(id);
  if (!analysis) return res.status(404).json({ message: "Analysis result not found." });

  const isOwner = analysis.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "You do not have access to this result." });
  }

  return res.json(analysis.toResultJSON());
}

async function latestResult(req, res) {
  const analysis = await Analysis.findOne({ user: req.user._id, status: "completed" }).sort({ analyzedAt: -1 });
  if (!analysis) return res.status(404).json({ message: "No analysis yet. Upload a resume first." });
  return res.json(analysis.toResultJSON());
}

async function listResultHistory(req, res) {
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const analyses = await Analysis.find({ user: req.user._id })
    .sort({ analyzedAt: -1 })
    .limit(limit);

  return res.json({
    results: analyses.map((analysis) => ({
      id: analysis._id.toString(),
      title: analysis.fileName.replace(/\.pdf$/i, ""),
      fileName: analysis.fileName,
      type: "Resume analysis",
      score: analysis.score,
      status: analysis.status,
      date: analysis.analyzedAt,
      targetRole: analysis.targetRole,
    })),
  });
}

module.exports = {
  getRoles,
  recommend,
  getRole,
  getRoadmap,
  updateProgress,
  getResult,
  latestResult,
  listResultHistory,
  listPublishedRoles,
};
