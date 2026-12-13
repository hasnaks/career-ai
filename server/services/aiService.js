/**
 * Optional AI provider (OpenAI-compatible chat completions API).
 *
 * The service is disabled unless AI_ENABLED=true and AI_API_KEY is set.
 * Every call is made on the server; the key never reaches the browser.
 * Any error returns { ok: false } so the caller can use the rules-based result
 * and label it honestly.
 */

const AI_DISABLED_REASON =
  "AI is not configured. Using rule-based analysis. Set AI_ENABLED=true and AI_API_KEY on the server to enable AI features.";

function isAiEnabled() {
  return String(process.env.AI_ENABLED).toLowerCase() === "true" && Boolean(process.env.AI_API_KEY);
}

function aiStatus() {
  return {
    enabled: isAiEnabled(),
    provider: isAiEnabled() ? process.env.AI_API_BASE_URL || "https://api.openai.com/v1" : null,
    model: isAiEnabled() ? process.env.AI_MODEL || "gpt-4o-mini" : null,
    notice: isAiEnabled() ? "AI analysis is enabled." : AI_DISABLED_REASON,
  };
}

async function requestJson(systemPrompt, userPrompt) {
  const baseUrl = (process.env.AI_API_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Number(process.env.AI_TIMEOUT_MS) || 20000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const body = await response.text();
      return { ok: false, error: `AI provider returned ${response.status}: ${body.slice(0, 200)}` };
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (!content) return { ok: false, error: "AI provider returned an empty response." };

    try {
      return { ok: true, data: JSON.parse(content) };
    } catch {
      return { ok: false, error: "AI response was not valid JSON." };
    }
  } catch (error) {
    const reason = error.name === "AbortError" ? "AI request timed out." : error.message;
    return { ok: false, error: reason };
  } finally {
    clearTimeout(timeout);
  }
}

function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function validateAnalysis(ai, fallback) {
  if (!ai || typeof ai !== "object") return null;
  if (typeof ai.score !== "number" || !Number.isFinite(ai.score)) return null;
  if (ai.score < 0 || ai.score > 100) return null;
  if (!Array.isArray(ai.strengths) || !Array.isArray(ai.improvements)) return null;

  const pickSkillNames = isStringArray(ai.skills) ? ai.skills : null;

  return {
    ...fallback,
    score: Math.round(ai.score),
    scoreBand: typeof ai.scoreBand === "string" ? ai.scoreBand : fallback.scoreBand,
    summary: typeof ai.summary === "string" ? ai.summary.slice(0, 1200) : fallback.summary,
    strengths: ai.strengths
      .filter((item) => item && typeof item.title === "string" && typeof item.detail === "string")
      .slice(0, 5)
      .map((item) => ({ title: item.title.slice(0, 120), detail: item.detail.slice(0, 600) })),
    improvements: ai.improvements
      .filter((item) => item && typeof item.title === "string" && typeof item.detail === "string")
      .slice(0, 5)
      .map((item) => ({ title: item.title.slice(0, 120), detail: item.detail.slice(0, 600) })),
    suggestions: Array.isArray(ai.suggestions)
      ? ai.suggestions
          .filter((item) => item && typeof item.title === "string")
          .slice(0, 6)
          .map((item) => ({
            title: String(item.title).slice(0, 120),
            detail: String(item.detail || "").slice(0, 600),
            impact: ["High", "Medium", "Low"].includes(item.impact) ? item.impact : "Medium",
          }))
      : fallback.suggestions,
    skills: pickSkillNames ? [...new Set([...fallback.skills.map((skill) => skill.name), ...pickSkillNames])].slice(0, 30) : fallback.skills,
  };
}

const ANALYSIS_SYSTEM_PROMPT = `You review student resumes for early-career technical roles.
Return JSON only, with this exact shape:
{"score": number 0-100, "scoreBand": string, "summary": string,
 "strengths": [{"title": string, "detail": string}],
 "improvements": [{"title": string, "detail": string}],
 "suggestions": [{"title": string, "detail": string, "impact": "High"|"Medium"|"Low"}]}
Base every statement on the resume text. Do not invent employers, degrees or skills.`;

/**
 * Refine the rules-based analysis with an LLM when enabled.
 * @returns {{ok: boolean, data?: object, error?: string, notice?: string}}
 */
async function analyzeResume(text, fallback, roleTitle) {
  if (!isAiEnabled()) return { ok: false, error: AI_DISABLED_REASON };

  const prompt = `Target role: ${roleTitle}\n\nResume text:\n"""\n${text.slice(0, 12000)}\n"""`;
  const response = await requestJson(ANALYSIS_SYSTEM_PROMPT, prompt);
  if (!response.ok) return { ok: false, error: response.error, notice: "AI analysis failed. Rule-based analysis was used instead." };

  const validated = validateAnalysis(response.data, fallback);
  if (!validated) {
    return { ok: false, error: "AI output failed validation.", notice: "AI output was not valid. Rule-based analysis was used instead." };
  }
  return { ok: true, data: validated, notice: "AI-assisted analysis. Review the result before relying on it." };
}

const ROADMAP_SYSTEM_PROMPT = `You create short learning plans for students.
Return JSON only with this shape:
{"summary": string, "phases": [{"title": string, "description": string, "duration": string,
 "level": string, "topics": [string], "project": {"title": string, "detail": string}}]}
Use 3 to 5 phases and 3 to 5 topics per phase. Do not invent external URLs.`;

/** Optional improvement of a generated roadmap. Falls back on any failure. */
async function generateRoadmap(role, missingSkills) {
  if (!isAiEnabled()) return { ok: false, error: AI_DISABLED_REASON };

  const prompt = `Target role: ${role.title}\nMissing skills: ${missingSkills.join(", ") || "none"}`;
  const response = await requestJson(ROADMAP_SYSTEM_PROMPT, prompt);
  if (!response.ok) return { ok: false, error: response.error };

  const data = response.data;
  if (!data || !Array.isArray(data.phases) || data.phases.length === 0) {
    return { ok: false, error: "AI roadmap output failed validation." };
  }

  const phases = data.phases
    .filter((phase) => phase && typeof phase.title === "string" && Array.isArray(phase.topics))
    .slice(0, 5)
    .map((phase, index) => ({
      id: `phase-${index + 1}`,
      title: phase.title.slice(0, 120),
      description: String(phase.description || "").slice(0, 500),
      duration: String(phase.duration || "2 weeks").slice(0, 40),
      level: String(phase.level || "Core").slice(0, 40),
      topics: phase.topics
        .filter((topic) => typeof topic === "string")
        .slice(0, 6)
        .map((name) => ({ name: name.slice(0, 120), done: false })),
      project: {
        title: String(phase.project?.title || "").slice(0, 120),
        detail: String(phase.project?.detail || "").slice(0, 500),
      },
    }));

  if (!phases.length) return { ok: false, error: "AI roadmap had no usable phases." };
  return { ok: true, data: { summary: String(data.summary || "").slice(0, 600), phases } };
}

module.exports = { isAiEnabled, aiStatus, analyzeResume, generateRoadmap, AI_DISABLED_REASON };
