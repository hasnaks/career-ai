const pdfParse = require("pdf-parse");
const { SKILL_CATALOG, CATEGORY_ORDER } = require("../config/constants");
const { matchRole } = require("./matchingService");

/**
 * Rules-based resume analysis.
 *
 * Everything here is deterministic and explainable: the PDF text is searched
 * for known skill names and common resume sections, and the score is built
 * from weighted checks. No claim of AI analysis is made for this path.
 */

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countTerm(text, term) {
  const pattern = new RegExp(`\\b${escapeRegExp(term)}\\b`, "gi");
  const matches = text.match(pattern);
  return matches ? matches.length : 0;
}

function cleanText(raw) {
  return String(raw || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function extractPdfText(buffer) {
  // pdf-parse 1.1.1 reads Node's pooled buffers from the start of the shared
  // ArrayBuffer and ignores byteOffset. A small Buffer can then look corrupt
  // ("bad XRef entry") after another module fills the pool. Pass a copy that
  // owns its ArrayBuffer from byte 0.
  const safeBuffer = new Uint8Array(buffer);
  const data = await pdfParse(safeBuffer);
  const text = cleanText(data.text);
  return { text, pages: data.numpages || 0, info: data.info || {} };
}

/** Find catalog skills in the resume text and assign a level from mentions. */
function detectSkills(text) {
  const lower = String(text || "").toLowerCase();
  const detected = [];

  for (const skill of SKILL_CATALOG) {
    let mentions = 0;
    for (const alias of new Set([skill.name.toLowerCase(), ...skill.aliases])) {
      mentions += countTerm(lower, alias);
    }
    if (mentions > 0) {
      // More mentions in context = stronger evidence. Capped so the number
      // stays an indicator, not a precise measurement.
      const level = Math.min(90, 48 + mentions * 7);
      detected.push({ name: skill.name, category: skill.category, level, mentions });
    }
  }

  return detected
    .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name))
    .map(({ name, category, level }) => ({ name, category, level }));
}

function extractExperience(text) {
  const lower = String(text || "").toLowerCase();
  const yearMatches = [...lower.matchAll(/(\d{1,2})\s*\+?\s*(?:years?|yrs?)\b/g)];
  const years = yearMatches.length
    ? Math.min(20, Math.max(...yearMatches.map((match) => Number(match[1]))))
    : 0;

  const internships = Math.min(6, countTerm(lower, "internship") + countTerm(lower, "intern"));
  const projects = Math.min(12, Math.max(countTerm(lower, "project"), countTerm(lower, "projects")));

  let education = "";
  const degrees = [
    ["B.Tech", /\bb\.?\s?tech\b/i],
    ["B.E.", /\bb\.?\s?e\.?\b/i],
    ["Bachelor", /\bbachelor/i],
    ["M.Tech", /\bm\.?\s?tech\b/i],
    ["Master", /\bmaster|m\.?\s?sc|mca/i],
    ["BCA", /\bbca\b/i],
    ["Diploma", /\bdiploma\b/i],
  ];
  for (const [label, pattern] of degrees) {
    if (pattern.test(text)) {
      education = label;
      break;
    }
  }

  return { years, internships, projects, education };
}

function structureChecks(text) {
  const has = {
    email: /[^\s@]+@[^\s@]+\.[^\s@]+/.test(text),
    phone: /(\+?\d[\d\s-]{8,}\d)/.test(text),
    links: /(github\.com|linkedin\.com|gitlab\.com|https?:\/\/)/i.test(text),
    education: /\b(education|b\.?tech|b\.?e\.?|bachelor|master|university|college)\b/i.test(text),
    experience: /\b(experience|internship|intern|employment|work history)\b/i.test(text),
    projects: /\bprojects?\b/i.test(text),
    skillsSection: /\b(skills|technical skills|technologies|tech stack)\b/i.test(text),
  };
  const numberedMetrics = (text.match(/\b\d+(\.\d+)?\s?(%|x|k|ms|s|sec|seconds|minutes|hours|users|students|customers|requests|records|downloads|stars)\b/gi) || []).length;
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return { ...has, numberedMetrics, wordCount };
}

function scoreBand(score) {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Strong foundation";
  if (score >= 55) return "Developing";
  return "Needs work";
}

function buildCategoryScores(skills) {
  const groups = new Map();
  for (const skill of skills) {
    if (!groups.has(skill.category)) groups.set(skill.category, []);
    groups.get(skill.category).push(skill.level);
  }
  return [...groups.entries()]
    .map(([category, levels]) => ({
      category,
      score: Math.round(levels.reduce((sum, level) => sum + level, 0) / levels.length),
    }))
    .sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));
}

function buildStrengths({ skills, categoryScores, checks, experience, match }) {
  const strengths = [];
  const topCategory = [...categoryScores].sort((a, b) => b.score - a.score)[0];

  if (topCategory && topCategory.score >= 70) {
    strengths.push({
      title: `Strong ${topCategory.category.toLowerCase()} fundamentals`,
      detail: `${topCategory.score}/100 across the ${topCategory.category.toLowerCase()} skills found in your resume.`,
    });
  }
  if (experience.projects >= 2) {
    strengths.push({
      title: "Project-led evidence",
      detail: `Your resume mentions ${experience.projects} projects. Recruiters look for this for early-career roles.`,
    });
  }
  if (checks.numberedMetrics >= 3) {
    strengths.push({
      title: "Measurable outcomes",
      detail: `We found ${checks.numberedMetrics} quantified results. Numbers make impact easy to judge.`,
    });
  }
  if (checks.email && checks.links) {
    strengths.push({
      title: "Easy to contact",
      detail: "Your email and at least one professional link appear in the resume text.",
    });
  }
  if (match.matchedSkills.length >= 4) {
    strengths.push({
      title: "Role-relevant skills present",
      detail: `You already show ${match.matchedSkills.length} of the core skills for this target role.`,
    });
  }
  if (skills.length >= 8) {
    strengths.push({
      title: "Broad technical coverage",
      detail: `${skills.length} recognised technical skills were found across several areas.`,
    });
  }
  if (!strengths.length) {
    strengths.push({
      title: "Resume text is readable",
      detail: "We could extract your resume text, so it is likely to pass a simple parser.",
    });
  }
  return strengths.slice(0, 4);
}

function buildImprovements({ match, checks, experience, skills, role }) {
  const improvements = [];

  if (match.missingSkills.length) {
    improvements.push({
      title: "Limited coverage of role skills",
      detail: `${role.title} expects ${match.missingSkills.slice(0, 3).join(", ")}. Add real use of these skills in a project or coursework line.`,
    });
  }
  if (!checks.numberedMetrics) {
    improvements.push({
      title: "No measurable results",
      detail: "Add at least two numbers, such as users served, latency, bundle size or test coverage.",
    });
  }
  if (!checks.experience) {
    improvements.push({
      title: "No experience section",
      detail: "Add internships, freelance work or open-source contributions with dates and outcomes.",
    });
  }
  if (!checks.links) {
    improvements.push({
      title: "Missing portfolio links",
      detail: "Add a GitHub and LinkedIn link so a reviewer can check your work.",
    });
  }
  if (!checks.skillsSection) {
    improvements.push({
      title: "No dedicated skills section",
      detail: "Group skills by area: languages, frontend, backend, databases and tools.",
    });
  }
  if (skills.length < 5) {
    improvements.push({
      title: "Thin technical skill list",
      detail: "List the languages, frameworks and tools you have actually used, not only course names.",
    });
  }
  if (experience.years === 0 && experience.internships === 0) {
    improvements.push({
      title: "No work or internship evidence",
      detail: "Add a project or internship entry that shows how you worked with other people.",
    });
  }
  if (!improvements.length) {
    improvements.push({
      title: "Deepen the strongest area",
      detail: "Coverage is good. Add one advanced project that shows ownership end to end.",
    });
  }
  return improvements.slice(0, 4);
}

function buildSuggestions({ match, checks, experience }) {
  const suggestions = [];

  if (match.missingSkills.length) {
    suggestions.push({
      title: `Add evidence for ${match.missingSkills[0]}`,
      detail: `Describe one task where you used ${match.missingSkills[0]}. Name the tool and the result.`,
      impact: "High",
    });
  }
  if (!checks.numberedMetrics) {
    suggestions.push({
      title: "Quantify two bullet points",
      detail: "Convert outcomes into numbers, such as response time, users served or load time reduced.",
      impact: "High",
    });
  }
  if (!checks.skillsSection) {
    suggestions.push({
      title: "Add a grouped Skills section",
      detail: "Group skills by Frontend, Backend, Database and Tools so parsers rank them correctly.",
      impact: "High",
    });
  }
  if (!checks.links) {
    suggestions.push({
      title: "Add GitHub and LinkedIn links",
      detail: "Put them in the header so a reviewer can open your work in one click.",
      impact: "Medium",
    });
  }
  if (experience.projects < 2) {
    suggestions.push({
      title: "Add one end-to-end project",
      detail: "A project with authentication, a database and a live deployment shows full-stack readiness.",
      impact: "Medium",
    });
  }
  if (checks.wordCount > 900) {
    suggestions.push({
      title: "Trim the resume",
      detail: `Your resume is about ${checks.wordCount} words. Keep the most relevant one or two pages.`,
      impact: "Low",
    });
  }
  if (!suggestions.length) {
    suggestions.push({
      title: "Tailor the summary to each role",
      detail: "Rewrite the top two lines for the exact job title you apply to.",
      impact: "Medium",
    });
  }
  return suggestions.slice(0, 5);
}

function buildSummary({ score, match, role, categoryScores }) {
  const top = [...categoryScores].sort((a, b) => b.score - a.score)[0];
  const strongest = top ? `${top.category.toLowerCase()} (${top.score}/100)` : "your core skills";
  if (match.missingSkills.length) {
    return (
      `Your resume scores ${score}/100 for ${role.title}, with ${strongest} as the strongest area. ` +
      `${match.missingSkills.slice(0, 3).join(", ")} are the clearest gaps for this role. ` +
      "This is a rules-based estimate, not a hiring decision."
    );
  }
  return (
    `Your resume scores ${score}/100 for ${role.title}. Your skills cover the core list for this role, ` +
    `with ${strongest} as the strongest area. Keep adding measurable project outcomes to stand out.`
  );
}

/**
 * Build the analysis object used by the UI.
 * @param {{text: string, role: object}} input
 */
function analyzeText({ text, role }) {
  const skillsDetected = detectSkills(text);
  const experience = extractExperience(text);
  const checks = structureChecks(text);
  const match = matchRole(role, skillsDetected);

  const requiredNames = new Set((role.requiredSkills || []).map((skill) => skill.name.toLowerCase()));
  const skills = skillsDetected.map((skill) => ({
    ...skill,
    required: requiredNames.has(skill.name.toLowerCase()),
  }));

  const structureCount = ["email", "phone", "links", "education", "experience", "projects", "skillsSection"].filter(
    (key) => checks[key]
  ).length;
  const structureScore = structureCount / 7;

  const quantifiedScore = Math.min(1, checks.numberedMetrics / 5);
  const experienceScore = Math.min(1, (experience.years * 0.25 + experience.internships * 0.25 + experience.projects * 0.15));
  const lengthScore =
    checks.wordCount >= 180 && checks.wordCount <= 800
      ? 1
      : checks.wordCount >= 100
        ? 0.6
        : 0.25;

  const coverage = match.match / 100;
  const score = Math.round(
    Math.min(100, Math.max(5, coverage * 55 + structureScore * 20 + quantifiedScore * 10 + experienceScore * 10 + lengthScore * 5))
  );

  const categoryScores = buildCategoryScores(skills);

  return {
    score,
    scoreBand: scoreBand(score),
    summary: buildSummary({ score, match, role, categoryScores }),
    keywordMatch: {
      found: match.matchedSkills.length,
      missing: match.missingSkills.length,
    },
    skills,
    categoryScores,
    strengths: buildStrengths({ skills, categoryScores, checks, experience, match }),
    improvements: buildImprovements({ match, checks, experience, skills, role }),
    suggestions: buildSuggestions({ match, checks, experience }),
    matchedSkills: match.matchedSkills,
    missingSkills: match.missingSkills,
    experience,
    checks,
  };
}

module.exports = {
  extractPdfText,
  detectSkills,
  extractExperience,
  structureChecks,
  analyzeText,
  scoreBand,
};
