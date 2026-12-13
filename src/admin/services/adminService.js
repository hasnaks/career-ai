// Centralized admin data access. The UI never imports mock data directly;
// this module switches between demo data and the Express API in one place.
import {
  adminProfile,
  adminNotifications,
  careerInsights,
  demoAdminCredentials,
  feedbackItems,
  feedbackSummary,
  overviewMetrics,
  platformContent,
  recentAdminActivity,
  recentRegistrations,
  resumeActivity,
  resumeAnalytics,
  students,
  usageStats,
  userGrowth,
} from "./adminMockData";
import * as api from "../../services/api";

// Shares the project-wide switch. Set VITE_USE_MOCK=false when the backend is live.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const copy = (value) => JSON.parse(JSON.stringify(value));

export async function loginAdmin({ email, password }) {
  if (!USE_MOCK) {
    const response = await api.adminLogin({ email, password });
    return response.data;
  }
  await delay(500);
  const normalized = String(email || "").trim().toLowerCase();
  if (normalized !== demoAdminCredentials.email || password !== demoAdminCredentials.password) {
    throw new Error("Invalid admin email or password.");
  }
  return { ...copy(adminProfile), role: "admin" };
}

export async function getOverview() {
  if (!USE_MOCK) {
    const response = await api.getAdminOverview();
    return response.data;
  }
  await delay(420);
  return {
    metrics: copy(overviewMetrics),
    usage: copy(usageStats),
    userGrowth: copy(userGrowth),
    resumeActivity: copy(resumeActivity),
    recentRegistrations: copy(recentRegistrations),
    recentActivity: copy(recentAdminActivity),
    notifications: copy(adminNotifications),
  };
}

export async function getStudents() {
  if (!USE_MOCK) {
    const response = await api.getAdminStudents();
    return response.data?.students ?? response.data ?? [];
  }
  await delay(380);
  return copy(students);
}

export async function getResumeAnalytics() {
  if (!USE_MOCK) {
    const response = await api.getAdminResumeAnalytics();
    return response.data;
  }
  await delay(400);
  return {
    ...copy(resumeAnalytics),
    activity: copy(resumeActivity),
  };
}

export async function getCareerInsights() {
  if (!USE_MOCK) {
    const response = await api.getAdminCareerInsights();
    return response.data;
  }
  await delay(380);
  return copy(careerInsights);
}

export async function getPlatformContent() {
  if (!USE_MOCK) {
    const response = await api.getAdminPlatformContent();
    return response.data;
  }
  await delay(360);
  return copy(platformContent);
}

export async function getFeedback() {
  if (!USE_MOCK) {
    const response = await api.getAdminFeedback();
    return response.data;
  }
  await delay(380);
  return {
    summary: copy(feedbackSummary),
    items: copy(feedbackItems),
  };
}

export async function saveAdminSettings(payload) {
  if (!USE_MOCK) {
    const response = await api.updateAdminSettings(payload);
    return response.data;
  }
  await delay(500);
  return { ...payload, updatedAt: new Date().toISOString() };
}

export async function savePlatformItem(entity, payload) {
  if (!USE_MOCK) {
    const response = await api.saveAdminPlatformItem(entity, payload);
    return response.data;
  }
  await delay(350);
  return { ...payload, id: payload.id ?? `${entity}_${Date.now()}` };
}

export async function updateStudentStatus(id, status) {
  if (!USE_MOCK) {
    const response = await api.updateAdminStudentStatus(id, status);
    return response.data;
  }
  await delay(250);
  return { id, status };
}

export async function updateFeedbackStatus(id, payload) {
  if (!USE_MOCK) {
    const response = await api.updateAdminFeedbackStatus(id, payload);
    return response.data;
  }
  await delay(250);
  return { id, ...payload };
}

export async function changeAdminPassword(payload) {
  if (!USE_MOCK) {
    const response = await api.changeAdminPassword(payload);
    return response.data;
  }
  await delay(300);
  return { message: "Password change needs backend support." };
}
