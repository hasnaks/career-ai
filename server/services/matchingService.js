const { SKILL_BY_NAME } = require("../config/constants");

/** Skill levels are 0-100. A bare skill name counts as "familiar" (55). */
function normalizeSkillList(skills = []) {
  const seen = new Set();
  const result = [];
  for (const skill of skills) {
    const rawName = typeof skill === "string" ? skill : skill?.name;
    const name = String(rawName || "").trim();
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    const level = typeof skill === "object" && Number.isFinite(skill?.level) ? skill.level : 55;
    result.push({
      name,
      level: Math.max(0, Math.min(100, Math.round(level))),
      category: (typeof skill === "object" && skill?.category) || SKILL_BY_NAME.get(key)?.category || "Other",
    });
  }
  return result;
}

function findOwned(skills, name) {
  const target = String(name).toLowerCase();
  return normalizeSkillList(skills).find((skill) => skill.name.toLowerCase() === target);
}

function priorityFor(weight) {
  if (weight >= 85) return "Critical";
  if (weight >= 72) return "Important";
  return "Helpful";
}

/**
 * Indicative match: role skills weighted by importance, where each owned skill
 * contributes in proportion to how close its level is to the expected level.
 * The formula is the same one the frontend uses, so both show the same number.
 */
function matchRole(role, rawSkills = []) {
  const skills = normalizeSkillList(rawSkills);
  const required = (role?.requiredSkills || []).map((item) => ({
    name: item.name,
    weight: item.weight ?? 60,
  }));

  if (!required.length) {
    return {
      match: 0,
      matchedSkills: [],
      missingSkills: [],
      missingDetails: [],
      explanations: ["This role has no required skills yet."],
      coverage: 0,
    };
  }

  const totalWeight = required.reduce((sum, item) => sum + item.weight, 0);
  let earned = 0;
  const matchedSkills = [];
  const missingDetails = [];

  for (const item of required) {
    const owned = findOwned(skills, item.name);
    if (owned) {
      matchedSkills.push(item.name);
      earned += item.weight * Math.min(1, owned.level / Math.max(item.weight, 1));
    } else {
      missingDetails.push({
        name: item.name,
        weight: item.weight,
        priority: priorityFor(item.weight),
      });
    }
  }

  const match = Math.round((earned / totalWeight) * 100);
  const missingSkills = missingDetails.map((item) => item.name);
  const explanations = [];

  if (missingSkills.length === 0) {
    explanations.push(`You cover all ${required.length} core skills for this role.`);
  } else {
    explanations.push(
      `You match ${matchedSkills.length} of ${required.length} core skills. ` +
        `The biggest gaps are ${missingDetails
          .slice()
          .sort((a, b) => b.weight - a.weight)
          .slice(0, 3)
          .map((item) => item.name)
          .join(", ")}.`
    );
  }
  if (matchedSkills.length) {
    explanations.push(`Matched skills: ${matchedSkills.join(", ")}.`);
  }
  explanations.push("The percentage reflects skill coverage, not your whole candidacy.");

  return {
    match,
    matchedSkills,
    missingSkills,
    missingDetails,
    explanations,
    coverage: totalWeight ? Math.round((matchedSkills.reduce((sum, name) => sum + (required.find((item) => item.name === name)?.weight || 0), 0) / totalWeight) * 100) : 0,
  };
}

/** Rank roles by match, highest first, with the explanation attached. */
function rankRoles(roles = [], skills = []) {
  return roles
    .map((role) => {
      const result = matchRole(role, skills);
      const base = typeof role.toPublicJSON === "function" ? role.toPublicJSON() : role;
      return {
        ...base,
        match: result.match,
        matchedSkills: result.matchedSkills,
        missingSkills: result.missingSkills,
        missingDetails: result.missingDetails,
        explanation: result.explanations[0],
        explanations: result.explanations,
      };
    })
    .sort((a, b) => b.match - a.match);
}

function skillGap(role, skills) {
  const result = matchRole(role, skills);
  const base = typeof role.toPublicJSON === "function" ? role.toPublicJSON() : role;
  return {
    role: base,
    match: result.match,
    matchedSkills: result.matchedSkills,
    missingSkills: result.missingSkills,
    missingDetails: result.missingDetails,
    explanations: result.explanations,
  };
}

module.exports = {
  normalizeSkillList,
  matchRole,
  rankRoles,
  skillGap,
  findOwned,
  priorityFor,
};
