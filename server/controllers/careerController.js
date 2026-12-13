const mongoose = require("mongoose");
const CareerRole = require("../models/CareerRole");
const Roadmap = require("../models/Roadmap");
const Analysis = require("../models/Analysis");
const Activity = require("../models/Activity");
const Resource = require("../models/Resource");
const { rankRoles, matchRole, normalizeSkillList } = require("../services/matchingService");
const {
  recommendCareers: aiRecommendCareers,
  enrichCareerRecommendations,
  recommendLearning: aiRecommendLearning,
  buildRuleLearningRecommendations,
} = require("../services/aiService");
const { buildRoadmap, personalize, SKILL_GUIDES } = require("../services/roadmapService");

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
  const latestAnalysis = await Analysis.findOne({ user: req.user._id, status: "completed" }).sort({ analyzedAt: -1 });
  const bodySkills = normalizeSkillList(req.body.skills || []);
  const skills = bodySkills.length
    ? bodySkills
    : normalizeSkillList(latestAnalysis?.skills || []);

  const roles = await listPublishedRoles();
  if (!roles.length) return res.status(503).json({ message: "No career roles are available yet." });

  const rankedRoles = rankRoles(roles, skills);
  const ai = latestAnalysis
    ? await aiRecommendCareers({
        resumeProfile: {
          summary: latestAnalysis.summary,
          targetRole: latestAnalysis.targetRole,
          scoreBand: latestAnalysis.scoreBand,
          experience: latestAnalysis.experience,
          strengths: latestAnalysis.strengths,
        },
        skills,
        rankedRoles,
      })
    : { ok: false, notice: "No analyzed resume was available. Rule-based matching was used." };
  const recommendations = enrichCareerRecommendations(rankedRoles, ai);
  const recommendationSource = ai.ok ? "ai" : "rules";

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
    recommendationSource,
    notice: ai.ok
      ? ai.notice
      : "Matches compare your skill list with each role's required skills, weighted by role importance. They are indicative only. Rule-based explanations and next steps are shown.",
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

function learningResourcesForGaps(missingDetails, publishedResources) {
  const resources = [];

  for (const detail of missingDetails) {
    const databaseResources = publishedResources.filter(
      (resource) => String(resource.skill || "").toLowerCase() === detail.name.toLowerCase()
    );
    for (const resource of databaseResources) {
      resources.push({
        id: resource._id.toString(),
        skill: detail.name,
        title: resource.title,
        type: resource.type,
        duration: resource.duration,
        url: resource.url || "",
      });
    }

    const curated = SKILL_GUIDES[detail.name]?.resource;
    if (curated) {
      resources.push({
        id: `curated:${detail.name}`,
        skill: detail.name,
        title: curated.title,
        type: curated.type,
        duration: curated.duration,
        url: curated.url || "",
      });
    }
  }

  return resources;
}

async function getRoadmap(req, res) {
  const role = await CareerRole.findOne({ slug: req.params.roleId });
  if (!role) return res.status(404).json({ message: "Career role not found." });

  const roadmap = await personalRoadmap({ role, userId: req.user._id });
  const publicRoadmap = roadmap.toPublicJSON();
  if (req.query.includeLearningRecommendations !== "true") return res.json(publicRoadmap);

  const latestAnalysis = await Analysis.findOne({ user: req.user._id, status: "completed" }).sort({ analyzedAt: -1 });
  const skills = normalizeSkillList(latestAnalysis?.skills || []);
  const missingDetails = latestAnalysis
    ? matchRole(role, skills).missingDetails.sort((a, b) => b.weight - a.weight)
    : [];
  const publishedResources = missingDetails.length
    ? await Resource.find({ status: "Published" })
    : [];
  const resources = learningResourcesForGaps(missingDetails, publishedResources);
  const ai = latestAnalysis && missingDetails.length
    ? await aiRecommendLearning({
        resumeProfile: {
          summary: latestAnalysis.summary,
          experience: latestAnalysis.experience,
        },
        skills,
        role: role.toPublicJSON(),
        missingDetails,
        resources,
      })
    : { ok: false, error: "No analyzed resume gaps are available for AI recommendations." };
  const learningRecommendations = ai.ok
    ? ai.data
    : buildRuleLearningRecommendations({ role: role.toPublicJSON(), missingDetails, resources });

  return res.json({
    ...publicRoadmap,
    learningRecommendations,
    learningRecommendationsSource: ai.ok ? "ai" : "rules",
  });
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
