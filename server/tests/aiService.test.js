const test = require("node:test");
const assert = require("node:assert/strict");
const {
  analyzeResume,
  explainSkillGap,
  buildSkillGapInsights,
  recommendLearning,
  buildRuleLearningRecommendations,
  AI_DISABLED_REASON,
} = require("../services/aiService");

const environmentKeys = ["AI_ENABLED", "AI_API_KEY", "AI_API_BASE_URL", "AI_MODEL", "AI_TIMEOUT_MS"];
const originalEnvironment = Object.fromEntries(environmentKeys.map((key) => [key, process.env[key]]));
const originalFetch = global.fetch;

const resumeText =
  "B.Tech in Computer Science. During my internship, I used React to build a dashboard and showed collaboration with designers.";

function rulesResult() {
  return {
    score: 55,
    scoreBand: "Developing",
    summary: "Rule-based summary.",
    skills: [{ name: "JavaScript", category: "Language", level: 62, required: true }],
    categoryScores: [{ category: "Language", score: 62 }],
    keywordMatch: { found: 1, missing: 2 },
    matchedSkills: ["JavaScript"],
    missingSkills: ["React", "Node.js"],
    strengths: [{ title: "Rule strength", detail: "Rule detail." }],
    improvements: [{ title: "Rule improvement", detail: "Rule detail." }],
    suggestions: [{ title: "Rule suggestion", detail: "Rule detail.", impact: "Medium" }],
    experience: { years: 0, internships: 1, projects: 1, education: "B.Tech" },
  };
}

function structuredAnalysis() {
  return {
    score: 72,
    scoreBand: "Strong foundation",
    assessment: "The resume shows early-career web experience through a project.",
    education: {
      summary: "B.Tech in Computer Science",
      evidence: "B.Tech in Computer Science",
    },
    experienceSummary: {
      summary: "Built a React dashboard during an internship.",
      evidence: ["During my internship", "I used React to build a dashboard"],
    },
    skills: [
      { name: "React", evidence: "React to build a dashboard" },
      { name: "Communication", evidence: "collaboration with designers" },
    ],
    strengths: [
      {
        title: "Applied project work",
        detail: "The resume describes building a dashboard during an internship.",
        evidence: ["During my internship, I used React to build a dashboard"],
      },
    ],
    weaknesses: [],
    missingInformation: [
      {
        title: "Project outcomes are not stated",
        detail: "The resume text does not include a measurable result for the dashboard project.",
      },
    ],
    suggestions: [
      {
        title: "Add a project outcome",
        detail: "If available, add a measurable result for the dashboard project.",
        impact: "Medium",
      },
    ],
  };
}

function providerResponse(content, status = 200) {
  return new Response(
    JSON.stringify({ choices: [{ message: { content } }] }),
    { status, headers: { "Content-Type": "application/json" } }
  );
}

function enableAi() {
  process.env.AI_ENABLED = "true";
  process.env.AI_API_KEY = "test-only-key";
  process.env.AI_API_BASE_URL = "https://provider.test/v1";
  process.env.AI_MODEL = "test-model";
  process.env.AI_TIMEOUT_MS = "1000";
}

function careerRecommendations() {
  return [
    {
      id: "frontend-developer",
      title: "Frontend Developer",
      description: "Build and maintain web interfaces.",
      match: 76,
      requiredSkills: [{ name: "React", weight: 85 }, { name: "TypeScript", weight: 72 }],
      matchedSkills: ["React"],
      missingSkills: ["TypeScript"],
      explanation: "You match 1 of 2 core skills.",
      explanations: ["You match 1 of 2 core skills.", "The score is an indicative skill comparison."],
    },
    {
      id: "data-analyst",
      title: "Data Analyst",
      description: "Turn data into useful reports.",
      match: 42,
      requiredSkills: [{ name: "SQL", weight: 80 }, { name: "Python", weight: 70 }],
      matchedSkills: ["SQL"],
      missingSkills: ["Python"],
      explanation: "You match 1 of 2 core skills.",
      explanations: ["You match 1 of 2 core skills.", "The score is an indicative skill comparison."],
    },
  ];
}

function careerInsights() {
  return {
    recommendations: [
      {
        roleId: "data-analyst",
        why: "Your profile shows experience organizing information into useful work.",
        suitability: "Your current background gives you a practical starting point for this role.",
        nextSteps: ["develop_missing_skills", "build_role_project"],
      },
      {
        roleId: "frontend-developer",
        why: "Your resume describes a React project that aligns with interface work.",
        suitability: "The project experience is relevant, while one core requirement remains to develop.",
        nextSteps: ["develop_missing_skills", "document_project_results"],
      },
    ],
  };
}

function skillGapFixture() {
  return {
    role: {
      id: "frontend-developer",
      title: "Frontend Developer",
      description: "Build usable web interfaces.",
      requiredSkills: [
        { name: "React", weight: 85 },
        { name: "TypeScript", weight: 72 },
        { name: "Accessibility", weight: 60 },
      ],
    },
    match: 54,
    matchedSkills: ["React"],
    missingSkills: ["TypeScript", "Accessibility"],
    missingDetails: [
      { name: "TypeScript", weight: 72, priority: "Important" },
      { name: "Accessibility", weight: 60, priority: "Helpful" },
    ],
    explanations: ["You match 1 of 3 core skills."],
  };
}

function skillGapInsights() {
  return {
    summary: "Your resume already lists React, and the role has two further requirements.",
    matched: [{ skill: "React", explanation: "Your resume lists React as a current skill." }],
    missing: [
      {
        skill: "TypeScript",
        whyItMatters: "The role weights TypeScript as an important requirement alongside React.",
        readinessBenefit: "Practicing it can help you show typed interface work in a project.",
      },
      {
        skill: "Accessibility",
        whyItMatters: "The role includes accessibility as a core interface requirement.",
        readinessBenefit: "Applying it helps you build interfaces that more people can use.",
      },
    ],
  };
}

function learningResources() {
  return [
    {
      id: "resource-typescript",
      skill: "TypeScript",
      title: "TypeScript Handbook",
      type: "Guide",
      duration: "3 hours",
      url: "https://www.typescriptlang.org/docs/handbook/",
    },
    {
      id: "resource-accessibility",
      skill: "Accessibility",
      title: "WCAG quick reference",
      type: "Guide",
      duration: "2 hours",
      url: "https://www.w3.org/WAI/WCAG22/quickref/",
    },
  ];
}

function learningPlan() {
  return {
    summary: "Start with the higher-weight requirement, then practice accessible interface patterns.",
    items: [
      {
        skill: "TypeScript",
        whyItMatters: "The role gives TypeScript a higher requirement weight than the next gap.",
        beginnerSteps: [
          "Read the supplied handbook's basic type examples.",
          "Add types to a small component and fix one type error at a time.",
        ],
        practiceActivity: "Build a small React form with typed input and validation.",
        resourceId: "resource-typescript",
      },
      {
        skill: "Accessibility",
        whyItMatters: "The role expects interfaces that work for people using different input methods.",
        beginnerSteps: [
          "Review the supplied quick reference for keyboard and contrast basics.",
          "Test a small page using only a keyboard and correct the issues you find.",
        ],
        practiceActivity: "Improve the keyboard navigation of the same small interface.",
        resourceId: "resource-accessibility",
      },
    ],
  };
}

test.afterEach(() => {
  for (const key of environmentKeys) {
    if (originalEnvironment[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnvironment[key];
  }
  global.fetch = originalFetch;
});

test("accepts structured analysis and merges validated findings into existing fields", async () => {
  enableAi();
  let requestBody;
  global.fetch = async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return providerResponse(JSON.stringify(structuredAnalysis()));
  };

  const result = await analyzeResume(resumeText, rulesResult(), "Frontend Developer");

  assert.equal(result.ok, true);
  assert.equal(result.data.score, 72);
  assert.equal(result.data.scoreBand, "Strong foundation");
  assert.match(result.data.summary, /B\.Tech in Computer Science/);
  assert.match(result.data.summary, /Built a React dashboard during an internship/);
  assert.deepEqual(result.data.experience, {
    years: 0,
    internships: 1,
    projects: 1,
    education: "B.Tech in Computer Science",
  });
  assert.ok(result.data.skills.some((skill) => skill.name === "React" && skill.required));
  assert.ok(result.data.skills.some((skill) => skill.name === "Communication"));
  assert.deepEqual(result.data.matchedSkills, ["JavaScript", "React"]);
  assert.deepEqual(result.data.missingSkills, ["Node.js"]);
  assert.equal(result.data.keywordMatch.found, 2);
  assert.equal(result.data.strengths[0].title, "Applied project work");
  assert.equal(result.data.improvements[0].title, "Project outcomes are not stated");
  assert.equal(result.data.suggestions[0].title, "Add a project outcome");
  assert.match(requestBody.messages[0].content, /Never invent or assume/);
  assert.match(requestBody.messages[0].content, /missingInformation/);
  assert.match(requestBody.messages[1].content, /Available skill catalog/);
});

test("uses the fallback when the provider content is invalid JSON", async () => {
  enableAi();
  global.fetch = async () => providerResponse("{not valid JSON");

  const result = await analyzeResume(resumeText, rulesResult(), "Frontend Developer");

  assert.equal(result.ok, false);
  assert.match(result.error, /not valid JSON/i);
  assert.match(result.notice, /Rule-based analysis was used instead/i);
});

test("rejects structured output with unsupported or ungrounded facts", async () => {
  enableAi();
  const invalid = structuredAnalysis();
  invalid.skills[0].evidence = "I have a PhD";
  global.fetch = async () => providerResponse(JSON.stringify(invalid));

  const result = await analyzeResume(resumeText, rulesResult(), "Frontend Developer");

  assert.equal(result.ok, false);
  assert.match(result.error, /failed validation/i);
  assert.match(result.notice, /Rule-based analysis was used instead/i);
});

test("does not call the provider when the API key is missing", async () => {
  process.env.AI_ENABLED = "true";
  delete process.env.AI_API_KEY;
  let called = false;
  global.fetch = async () => {
    called = true;
    throw new Error("Provider should not be called without a key.");
  };

  const result = await analyzeResume(resumeText, rulesResult(), "Frontend Developer");

  assert.equal(result.ok, false);
  assert.equal(result.error, AI_DISABLED_REASON);
  assert.equal(called, false);
});

test("uses the fallback when the provider returns an error", async () => {
  enableAi();
  global.fetch = async () => new Response("provider unavailable", { status: 503 });

  const result = await analyzeResume(resumeText, rulesResult(), "Frontend Developer");

  assert.equal(result.ok, false);
  assert.match(result.error, /503/);
  assert.match(result.notice, /Rule-based analysis was used instead/i);
});

test("accepts explanations only for ranked roles and preserves weighted scores and skills", async () => {
  enableAi();
  global.fetch = async () => providerResponse(JSON.stringify(careerInsights()));
  const ranked = careerRecommendations();

  const ai = await require("../services/aiService").recommendCareers({
    resumeProfile: { summary: "Resume includes a React project.", targetRole: "Frontend Developer" },
    skills: [{ name: "React", level: 70 }, { name: "SQL", level: 60 }],
    rankedRoles: ranked,
  });
  const { enrichCareerRecommendations } = require("../services/aiService");
  const enriched = enrichCareerRecommendations(ranked, ai);

  assert.equal(ai.ok, true);
  assert.deepEqual(enriched.map((role) => role.id), ranked.map((role) => role.id));
  assert.deepEqual(enriched.map((role) => role.match), ranked.map((role) => role.match));
  assert.deepEqual(enriched.map((role) => role.matchedSkills), ranked.map((role) => role.matchedSkills));
  assert.deepEqual(enriched.map((role) => role.missingSkills), ranked.map((role) => role.missingSkills));
  assert.equal(enriched[0].explanation, "Your resume describes a React project that aligns with interface work.");
  assert.equal(enriched[0].recommendationSource, "ai");
  assert.match(enriched[0].nextSteps[0], /TypeScript/);
  assert.equal(enriched[1].id, "data-analyst");
});

test("rejects career recommendations containing an unknown role id", async () => {
  enableAi();
  const invalid = careerInsights();
  invalid.recommendations[0].roleId = "unpublished-role";
  global.fetch = async () => providerResponse(JSON.stringify(invalid));

  const result = await require("../services/aiService").recommendCareers({
    resumeProfile: { summary: "Resume profile." },
    skills: [{ name: "React" }],
    rankedRoles: careerRecommendations(),
  });

  assert.equal(result.ok, false);
  assert.match(result.error, /failed validation/i);
});

test("uses rule-based career recommendations when the provider returns invalid JSON", async () => {
  enableAi();
  global.fetch = async () => providerResponse("not valid JSON");
  const ranked = careerRecommendations();

  const result = await require("../services/aiService").recommendCareers({
    resumeProfile: { summary: "Resume profile." },
    skills: [{ name: "React" }],
    rankedRoles: ranked,
  });
  const { enrichCareerRecommendations } = require("../services/aiService");
  const fallback = enrichCareerRecommendations(ranked, result);

  assert.equal(result.ok, false);
  assert.match(result.error, /not valid JSON/i);
  assert.deepEqual(fallback.map((role) => role.match), ranked.map((role) => role.match));
  assert.ok(fallback.every((role) => role.recommendationSource === "rules"));
});

test("rejects unsupported skills in AI-generated recommendation text", async () => {
  enableAi();
  const invalid = careerInsights();
  invalid.recommendations[1].why = "Your Python experience makes this role a strong choice.";
  global.fetch = async () => providerResponse(JSON.stringify(invalid));

  const result = await require("../services/aiService").recommendCareers({
    resumeProfile: { summary: "Resume includes a React project." },
    skills: [{ name: "React" }, { name: "SQL" }],
    rankedRoles: careerRecommendations(),
  });

  assert.equal(result.ok, false);
  assert.match(result.error, /failed validation/i);
});

test("does not call the provider for career recommendations without an API key", async () => {
  process.env.AI_ENABLED = "true";
  delete process.env.AI_API_KEY;
  let called = false;
  global.fetch = async () => {
    called = true;
    throw new Error("Provider should not be called without a key.");
  };

  const result = await require("../services/aiService").recommendCareers({
    resumeProfile: { summary: "Resume profile." },
    skills: [],
    rankedRoles: careerRecommendations(),
  });

  assert.equal(result.ok, false);
  assert.equal(result.error, AI_DISABLED_REASON);
  assert.equal(called, false);
});

test("uses the fallback after a career recommendation provider failure", async () => {
  enableAi();
  global.fetch = async () => new Response("provider unavailable", { status: 503 });
  const ranked = careerRecommendations();
  const result = await require("../services/aiService").recommendCareers({
    resumeProfile: { summary: "Resume profile." },
    skills: [{ name: "React" }],
    rankedRoles: ranked,
  });
  const { enrichCareerRecommendations } = require("../services/aiService");
  const fallback = enrichCareerRecommendations(ranked, result);

  assert.equal(result.ok, false);
  assert.deepEqual(fallback.map((role) => role.match), ranked.map((role) => role.match));
  assert.deepEqual(fallback.map((role) => role.explanation), ranked.map((role) => role.explanation));
  assert.ok(fallback.every((role) => role.recommendationSource === "rules" && role.nextSteps.length > 0));
});

test("falls back when the career recommendation provider times out", async () => {
  enableAi();
  process.env.AI_TIMEOUT_MS = "10";
  global.fetch = async (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener("abort", () => {
      const error = new Error("Aborted");
      error.name = "AbortError";
      reject(error);
    }, { once: true });
  });

  const result = await require("../services/aiService").recommendCareers({
    resumeProfile: { summary: "Resume profile." },
    skills: [],
    rankedRoles: careerRecommendations(),
  });

  assert.equal(result.ok, false);
  assert.match(result.error, /timed out/i);
});

test("uses deterministic next steps and labels rule-based recommendations", () => {
  const { enrichCareerRecommendations } = require("../services/aiService");
  const ranked = careerRecommendations();
  const fallback = enrichCareerRecommendations(ranked, { ok: false });

  assert.equal(fallback[0].recommendationSource, "rules");
  assert.equal(fallback[0].match, ranked[0].match);
  assert.deepEqual(fallback[0].matchedSkills, ranked[0].matchedSkills);
  assert.deepEqual(fallback[0].missingSkills, ranked[0].missingSkills);
  assert.ok(fallback[0].nextSteps.some((step) => step.includes("TypeScript")));
});

test("explains only the exact server-matched and missing skills", async () => {
  enableAi();
  const gap = skillGapFixture();
  let requestBody;
  global.fetch = async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return providerResponse(JSON.stringify(skillGapInsights()));
  };

  const result = await explainSkillGap({
    resumeProfile: { summary: "Resume shows a React interface project." },
    skills: [{ name: "React", level: 68 }],
    gap,
  });
  const enriched = buildSkillGapInsights(gap, result);

  assert.equal(result.ok, true);
  assert.equal(enriched.source, "ai");
  assert.deepEqual(enriched.matched.map((item) => item.skill), gap.matchedSkills);
  assert.deepEqual(enriched.missing.map((item) => item.skill), gap.missingSkills);
  assert.deepEqual(enriched.missing.map((item) => item.priority), ["Important", "Helpful"]);
  assert.deepEqual(enriched.missing.map((item) => item.weight), [72, 60]);
  assert.equal(gap.match, 54);
  assert.deepEqual(JSON.parse(requestBody.messages[1].content).missingSkills, gap.missingDetails);
});

test("uses the rule-based skill gap when the provider returns invalid JSON", async () => {
  enableAi();
  global.fetch = async () => providerResponse("not valid JSON");
  const gap = skillGapFixture();

  const result = await explainSkillGap({ resumeProfile: {}, skills: ["React"], gap });
  const fallback = buildSkillGapInsights(gap, result);

  assert.equal(result.ok, false);
  assert.match(result.error, /not valid JSON/i);
  assert.equal(fallback.source, "rules");
  assert.deepEqual(fallback.missing.map((item) => item.skill), gap.missingSkills);
});

test("rejects skill-gap explanations with skills outside the matcher result", async () => {
  enableAi();
  const invalid = skillGapInsights();
  invalid.matched[0].skill = "Python";
  global.fetch = async () => providerResponse(JSON.stringify(invalid));

  const result = await explainSkillGap({ resumeProfile: {}, skills: ["React"], gap: skillGapFixture() });

  assert.equal(result.ok, false);
  assert.match(result.error, /failed validation/i);
});

test("does not call the skill-gap provider when the API key is missing", async () => {
  process.env.AI_ENABLED = "true";
  delete process.env.AI_API_KEY;
  let called = false;
  global.fetch = async () => {
    called = true;
    throw new Error("Provider should not be called without a key.");
  };

  const result = await explainSkillGap({ resumeProfile: {}, skills: [], gap: skillGapFixture() });

  assert.equal(result.ok, false);
  assert.equal(result.error, AI_DISABLED_REASON);
  assert.equal(called, false);
});

test("uses rule-based skill-gap explanations when the provider fails", async () => {
  enableAi();
  global.fetch = async () => new Response("provider unavailable", { status: 503 });
  const gap = skillGapFixture();

  const result = await explainSkillGap({ resumeProfile: {}, skills: ["React"], gap });
  const fallback = buildSkillGapInsights(gap, result);

  assert.equal(result.ok, false);
  assert.match(result.error, /503/);
  assert.equal(fallback.source, "rules");
  assert.equal(fallback.missing[0].priority, gap.missingDetails[0].priority);
});

test("falls back when skill-gap explanations time out", async () => {
  enableAi();
  process.env.AI_TIMEOUT_MS = "10";
  global.fetch = async (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener("abort", () => {
      const error = new Error("Aborted");
      error.name = "AbortError";
      reject(error);
    }, { once: true });
  });

  const result = await explainSkillGap({ resumeProfile: {}, skills: [], gap: skillGapFixture() });

  assert.equal(result.ok, false);
  assert.match(result.error, /timed out/i);
});

test("builds a personalised learning plan only with verified skill resources", async () => {
  enableAi();
  const role = skillGapFixture().role;
  const missingDetails = skillGapFixture().missingDetails;
  const resources = learningResources();
  global.fetch = async (_url, options) => {
    const requestBody = JSON.parse(JSON.parse(options.body).messages[1].content);
    assert.deepEqual(requestBody.availableResources.map((item) => item.id), resources.map((item) => item.id));
    return providerResponse(JSON.stringify(learningPlan()));
  };

  const result = await recommendLearning({
    resumeProfile: { summary: "Resume shows an existing React interface project." },
    skills: ["React"],
    role,
    missingDetails,
    resources,
  });

  assert.equal(result.ok, true, result.error);
  assert.deepEqual(result.data.items.map((item) => item.skill), ["TypeScript", "Accessibility"]);
  assert.deepEqual(result.data.items.map((item) => item.priority), ["Important", "Helpful"]);
  assert.deepEqual(result.data.items.map((item) => item.sequence), [1, 2]);
  assert.equal(result.data.items[0].resource.url, resources[0].url);
});

test("rejects learning plans with unknown skills or invented resources", async () => {
  enableAi();
  const invalid = learningPlan();
  invalid.items[0].resourceId = "invented-resource-id";
  global.fetch = async () => providerResponse(JSON.stringify(invalid));

  const result = await recommendLearning({
    resumeProfile: {},
    skills: ["React"],
    role: skillGapFixture().role,
    missingDetails: skillGapFixture().missingDetails,
    resources: learningResources(),
  });

  assert.equal(result.ok, false);
  assert.match(result.error, /failed validation/i);
});

test("uses the existing roadmap recommendations when AI learning output is invalid", () => {
  const fallback = buildRuleLearningRecommendations({
    role: skillGapFixture().role,
    missingDetails: skillGapFixture().missingDetails,
    resources: learningResources(),
  });

  assert.deepEqual(fallback.items.map((item) => item.skill), ["TypeScript", "Accessibility"]);
  assert.deepEqual(fallback.items.map((item) => item.priority), ["Important", "Helpful"]);
  assert.equal(fallback.items[0].resource.id, "resource-typescript");
  assert.ok(fallback.items.every((item) => item.beginnerSteps.length > 0 && item.practiceActivity));
});