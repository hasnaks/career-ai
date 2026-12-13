// Pure helpers shared by the skill gap and career recommendation views.

export function skillNames(skills = []) {
  return skills.map((skill) => (typeof skill === "string" ? skill : skill.name));
}

export function hasSkill(skills, name) {
  const target = String(name).toLowerCase();
  return skillNames(skills).some((skill) => skill.toLowerCase() === target);
}

export function requiredSkills(role) {
  return role?.requiredSkills ?? [];
}

export function matchedSkills(role, skills) {
  return requiredSkills(role)
    .filter((item) => hasSkill(skills, item.name))
    .map((item) => item.name);
}

export function missingSkills(role, skills) {
  return requiredSkills(role)
    .filter((item) => !hasSkill(skills, item.name))
    .map((item) => item.name);
}

export function weakSkills(role, skills, threshold = 50) {
  return requiredSkills(role)
    .filter((item) => {
      const owned = skills.find(
        (skill) =>
          (typeof skill === "string" ? skill : skill.name).toLowerCase() === item.name.toLowerCase()
      );
      return owned && typeof owned !== "string" && owned.level < threshold;
    })
    .map((item) => item.name);
}

/**
 * Indicative match: required skills weighted by role importance, where each
 * skill contributes in proportion to how close your proficiency is to the
 * level the role expects. Owning a skill at a low level is not full coverage.
 */
export function matchPercentage(role, skills) {
  const required = requiredSkills(role);
  if (!required.length) return 0;
  const totalWeight = required.reduce((sum, item) => sum + item.weight, 0);
  const earned = required.reduce((sum, item) => {
    const owned = skills.find(
      (skill) =>
        (typeof skill === "string" ? skill : skill.name).toLowerCase() ===
        item.name.toLowerCase()
    );
    if (!owned) return sum;
    const level = typeof owned === "string" ? 55 : owned.level ?? 55;
    return sum + item.weight * Math.min(1, level / Math.max(item.weight, 1));
  }, 0);
  return Math.round((earned / totalWeight) * 100);
}

export function rankRoles(roles, skills) {
  return [...roles]
    .map((role) => ({
      ...role,
      match: matchPercentage(role, skills),
      matchedSkills: matchedSkills(role, skills),
      missingSkills: missingSkills(role, skills),
    }))
    .sort((a, b) => b.match - a.match);
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function scoreBand(score) {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Strong foundation";
  if (score >= 55) return "Developing";
  return "Needs work";
}
