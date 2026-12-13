import axios from "axios";

// Centralized API entry point for the Node.js / Express backend.
// Configure with VITE_API_BASE_URL when the backend is running elsewhere.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { Accept: "application/json" },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.code === "ECONNABORTED"
        ? "The request timed out. Please try again."
        : "Unable to reach the CareerAI API. Check that the backend is running.");
    return Promise.reject(new Error(message));
  }
);

export const endpoints = {
  login: "/auth/login",
  uploadResume: "/resume/upload",
  analyzeResume: "/resume/analyze",
  skillGap: "/skills/gap",
  careerRecommend: "/career/recommend",
  result: (id) => `/results/${id}`,
};

// Admin endpoints. The Express team should enforce role-based authorization on
// every one of these routes — the frontend guard is only a navigation helper.
export const adminEndpoints = {
  login: "/admin/auth/login",
  overview: "/admin/overview",
  students: "/admin/students",
  resumeAnalytics: "/admin/resume-analytics",
  careerInsights: "/admin/career-insights",
  platform: "/admin/platform",
  platformItem: (entity) => `/admin/platform/${entity}`,
  feedback: "/admin/feedback",
  settings: "/admin/settings",
};

/** POST /auth/login — { email, password }. Returns a student session. */
export function studentLogin(payload) {
  return api.post(endpoints.login, payload);
}

/** POST /resume/upload — multipart form with the selected PDF. */
export function uploadResume(file, onUploadProgress) {
  const formData = new FormData();
  formData.append("resume", file);
  return api.post(endpoints.uploadResume, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress,
  });
}

/** POST /resume/analyze — accepts an uploaded resume id (or a file reference). */
export function analyzeResume(payload) {
  return api.post(endpoints.analyzeResume, payload);
}

/** POST /skills/gap — { roleId, skills: string[] } */
export function requestSkillGap(payload) {
  return api.post(endpoints.skillGap, payload);
}

/** POST /career/recommend — { skills: string[] } */
export function requestRecommendations(payload) {
  return api.post(endpoints.careerRecommend, payload);
}

/** GET /results/:id */
export function getResult(id) {
  return api.get(endpoints.result(id));
}

/** POST /admin/auth/login — { email, password }. Returns an admin session. */
export function adminLogin(payload) {
  return api.post(adminEndpoints.login, payload);
}

/** GET /admin/overview — platform metrics, charts and recent activity. */
export function getAdminOverview() {
  return api.get(adminEndpoints.overview);
}

/** GET /admin/students — registered students. */
export function getAdminStudents() {
  return api.get(adminEndpoints.students);
}

/** GET /admin/resume-analytics — upload and analysis statistics. */
export function getAdminResumeAnalytics() {
  return api.get(adminEndpoints.resumeAnalytics);
}

/** GET /admin/career-insights — role and skill trend statistics. */
export function getAdminCareerInsights() {
  return api.get(adminEndpoints.careerInsights);
}

/** GET /admin/platform — categories, roles, roadmaps and resources. */
export function getAdminPlatformContent() {
  return api.get(adminEndpoints.platform);
}

/** POST /admin/platform/:entity — create or update content (category, role...). */
export function saveAdminPlatformItem(entity, payload) {
  return api.post(adminEndpoints.platformItem(entity), payload);
}

/** GET /admin/feedback — feedback, ratings and reported issues. */
export function getAdminFeedback() {
  return api.get(adminEndpoints.feedback);
}

/** PUT /admin/settings — admin profile and workspace preferences. */
export function updateAdminSettings(payload) {
  return api.put(adminEndpoints.settings, payload);
}

export default api;
