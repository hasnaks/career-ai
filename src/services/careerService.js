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

// Flip to "false" through VITE_USE_MOCK once the Express backend is live.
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
    const result = await api.analyzeResume({ resumeId, fileName: file.name });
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

export async function getAnalysis() {
  if (!USE_MOCK) {
    const response = await api.getResult(analysisResult.id);
    return response.data;
  }
  await delay(120);
  return copy(analysisResult);
}

export async function getSkillRoles() {
  if (!USE_MOCK) {
    // The backend contract returns the role catalogue alongside gap analysis.
    const response = await api.requestSkillGap({ roleId: null, skills: [] });
    return response.data?.roles ?? [];
  }
  await delay(80);
  return copy(jobRoles);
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

export async function getRoadmap(roleId = "full-stack") {
  if (!USE_MOCK) {
    const response = await api.getResult(`roadmap-${roleId}`);
    return response.data;
  }
  await delay(120);
  return copy(learningRoadmap);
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
