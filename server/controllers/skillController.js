const Analysis = require("../models/Analysis");
const Activity = require("../models/Activity");
const { skillGap, normalizeSkillList } = require("../services/matchingService");
const CareerRole = require("../models/CareerRole");
const { SKILL_CATALOG } = require("../config/constants");

async function listPublishedRoles() {
  const roles = await CareerRole.find({ status: "Published" }).sort({ title: 1 });
  return roles.map((role) => role.toPublicJSON());
}

async function latestStudentSkills(userId) {
  const latest = await Analysis.findOne({ user: userId, status: "completed" }).sort({ analyzedAt: -1 });
  return latest ? latest.skills.map((skill) => ({ name: skill.name, level: skill.level, category: skill.category })) : [];
}

/**
 * POST /api/skills/gap
 * Body: { roleId?: string, skills?: Array<string|{name,level}> }
 * With no roleId the response contains the role catalogue, which is how the
 * frontend loads the role selector. With a roleId it returns the gap analysis.
 */
async function gap(req, res) {
  const roles = await listPublishedRoles();
  const skills = normalizeSkillList(req.body.skills || []).length
    ? normalizeSkillList(req.body.skills)
    : await latestStudentSkills(req.user._id);

  if (!req.body.roleId) {
    return res.json({
      roles,
      catalog: SKILL_CATALOG.map((skill) => skill.name),
      skills,
      usage: "Send roleId with skills to calculate a gap.",
    });
  }

  const role = roles.find(
    (item) => item.id === String(req.body.roleId) || item._id === String(req.body.roleId)
  );
  if (!role) return res.status(404).json({ message: "That career role was not found." });

  const result = skillGap(role, skills);

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: "completed a skill gap check",
    target: role.title,
    type: "skills",
  });

  return res.json({
    ...result,
    roles,
    skills,
    priorityLegend: {
      Critical: "Weight 85 or higher",
      Important: "Weight 72 to 84",
      Helpful: "Weight below 72",
    },
  });
}

async function getCatalog(req, res) {
  return res.json({
    skills: SKILL_CATALOG.map(({ name, category, aliases }) => ({ name, category, aliases })),
    groups: SKILL_CATALOG.reduce((groups, skill) => {
      groups[skill.category] = groups[skill.category] || [];
      groups[skill.category].push(skill.name);
      return groups;
    }, {}),
  });
}

module.exports = { gap, getCatalog, latestStudentSkills };
