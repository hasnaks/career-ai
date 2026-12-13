import {
  analysisResult,
  dashboardStats,
  jobRoles,
  learningRoadmap,
  recentAnalyses,
  userProfile,
} from "./mockData";
import { rankRoles, matchPercentage, matchedSkills, missingSkills } from "../utils/matching";
import * as api from "./api";

// Flip to "false" through VITE_USE_MOCK to use the Express backend.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const copy = (value) => JSON.parse(JSON.stringify(value));

/**
 * POST /resume/upload + POST /resume/analyze.
 * Mock mode simulates upload progress, then returns the sample analysis
 * tagged with the selected file's name and size.
 */
export async function analyzeResumeFile(file, onProgress) {
  if (!USE_MOCK) {
    const upload = await api.uploadResume(file, (event) => {
      if (!event.total || !onProgress) return;
      onProgress(Math.round((event.loaded / event.total) * 60));
    });
    const resumeId = upload.data?.resumeId ?? upload.data?.id;
    onProgress?.(75);
    const result = await api.analyzeResume({ resumeId, fileName: file.name });
    onProgress?.(100);
    return result.data;
  }

  for (let step = 20; step <= 90; step += 10) {
    await delay(180);
    onProgress?.(step);
  }
  await delay(500);
  onProgress?.(100);
  return {
    ...copy(analysisResult),
    fileName: file.name,
    fileSize: file.size,
    analyzedAt: new Date().toISOString(),
    score: analysisResult.score,
  };
}

/** Latest saved analysis, or null when the student has none yet. */
export async function getAnalysis() {
  if (!USE_MOCK) {
    try {
      const response = await api.getLatestAnalysis();
      return response.data;
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
  }
  await delay(120);
  return copy(analysisResult);
}

export async function getAnalysisHistory() {
  if (!USE_MOCK) {
    const response = await api.getAnalysisHistory();
    return (response.data?.results ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      fileName: item.fileName,
      type: "Resume analysis",
      score: item.score,
      date: item.date,
      status: item.status,
    }));
  }
  await delay(80);
  return copy(recentAnalyses);
}

/** Roles used by the skill gap selector and the dashboard. */
export async function getSkillRoles() {
  if (!USE_MOCK) {
    const response = await api.getRoles();
    return response.data?.roles ?? [];
  }
  await delay(80);
  return copy(jobRoles);
}

export async function getSkillCatalog() {
  if (!USE_MOCK) {
    const response = await api.getSkillCatalog();
    return (response.data?.skills ?? []).map((skill) => skill.name);
  }
  await delay(40);
  return copy(jobRoles.flatMap((role) => role.requiredSkills.map((skill) => skill.name)));
}

export async function getSkillGap(roleId, skills) {
  if (!USE_MOCK) {
    const response = await api.requestSkillGap({ roleId, skills });
    return response.data;
  }
  await delay(320);
  const role = jobRoles.find((item) => item.id === roleId) ?? jobRoles[0];
  return {
    role,
    match: matchPercentage(role, skills),
    matchedSkills: matchedSkills(role, skills),
    missingSkills: missingSkills(role, skills),
  };
}

export async function getRecommendations(skills) {
  if (!USE_MOCK) {
    const response = await api.requestRecommendations({ skills });
    return response.data?.recommendations ?? [];
  }
  await delay(300);
  return rankRoles(jobRoles, skills);
}

export async function getRoadmap(roleId = "full-stack", options = {}) {
  if (!USE_MOCK) {
    const params = options.includeLearningRecommendations
      ? { includeLearningRecommendations: "true" }
      : undefined;
    const response = await api.getRoadmap(roleId, params);
    return response.data;
  }
  await delay(120);
  return copy(learningRoadmap);
}

/** Persist one topic check. Returns the updated roadmap. */
export async function saveRoadmapProgress(roleId, phaseId, topicName, done) {
  if (USE_MOCK) return null;
  const response = await api.saveRoadmapProgress(roleId, { phaseId, topicName, done });
  return response.data;
}

/** Clear all progress for a roadmap. */
export async function resetRoadmapProgress(roleId, roadmap) {
  if (USE_MOCK) return null;
  const topics = (roadmap?.phases ?? []).flatMap((phase) =>
    phase.topics.map((topic) => ({ phaseId: phase.id, topicName: topic.name, done: false }))
  );
  const response = await api.saveRoadmapProgress(roleId, { topics });
  return response.data;
}

export function getDashboardSnapshot() {
  return {
    profile: copy(userProfile),
    stats: copy(dashboardStats),
    activity: copy(recentAnalyses),
    roles: rankRoles(jobRoles, analysisResult.skills).slice(0, 3),
    skills: copy(analysisResult.skills),
    roadmap: copy(learningRoadmap),
  };
}
