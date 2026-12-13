import axios from "axios";

// Centralized API entry point for the Node.js / Express backend.
// Configure with VITE_API_BASE_URL when the backend is running elsewhere.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const STUDENT_SESSION_KEY = "careerai:student-session";
export const ADMIN_SESSION_KEY = "careerai:admin-session";

export function readStoredSession(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { Accept: "application/json" },
});

// The API uses two separate sessions. Admin routes get the admin token,
// everything else gets the student token. Login routes never send a token.
api.interceptors.request.use((config) => {
  const url = config.url || "";
  const isAdminPath = url.startsWith("/admin/") && !url.startsWith("/admin/auth/login") && !url.startsWith("/admin/login");
  const session = readStoredSession(isAdminPath ? ADMIN_SESSION_KEY : STUDENT_SESSION_KEY);
  if (session?.token) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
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
    const wrapped = new Error(message);
    wrapped.status = error.response?.status;
    return Promise.reject(wrapped);
  }
);

export const endpoints = {
  login: "/auth/login",
  register: "/auth/student/register",
  me: "/auth/me",
  logout: "/auth/logout",
  uploadResume: "/resume/upload",
  analyzeResume: "/resume/analyze",
  skillGap: "/skills/gap",
  skillCatalog: "/skills/catalog",
  careerRecommend: "/career/recommend",
  roles: "/career/roles",
  roadmap: (roleId) => `/career/roadmap/${roleId}`,
  roadmapProgress: (roleId) => `/career/roadmap/${roleId}/progress`,
  latestAnalysis: "/career/results/latest",
  analysisHistory: "/career/results/history",
  result: (id) => `/results/${id}`,
  feedback: "/feedback",
  myFeedback: "/feedback/mine",
};

// Admin endpoints. The Express backend enforces role-based authorization on
// every one of these routes — the frontend guard is only a navigation helper.
export const adminEndpoints = {
  login: "/admin/auth/login",
  me: "/admin/me",
  overview: "/admin/overview",
  students: "/admin/students",
  student: (id) => `/admin/students/${id}`,
  studentStatus: (id) => `/admin/students/${id}/status`,
  resumeAnalytics: "/admin/resume-analytics",
  careerInsights: "/admin/career-insights",
  platform: "/admin/platform",
  platformItem: (entity) => `/admin/platform/${entity}`,
  platformItemById: (entity, id) => `/admin/platform/${entity}/${id}`,
  feedback: "/admin/feedback",
  feedbackStatus: (id) => `/admin/feedback/${id}`,
  settings: "/admin/settings",
  password: "/admin/settings/password",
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

/** GET /skills/catalog */
export function getSkillCatalog() {
  return api.get(endpoints.skillCatalog);
}

/** POST /career/recommend — { skills: string[] } */
export function requestRecommendations(payload) {
  return api.post(endpoints.careerRecommend, payload);
}

/** GET /career/roles */
export function getRoles() {
  return api.get(endpoints.roles);
}

/** GET /career/results/latest */
export function getLatestAnalysis() {
  return api.get(endpoints.latestAnalysis);
}

/** GET /career/results/history */
export function getAnalysisHistory() {
  return api.get(endpoints.analysisHistory);
}

/** GET /career/roadmap/:roleId */
export function getRoadmap(roleId, params) {
  return api.get(endpoints.roadmap(roleId), { params });
}

/** PATCH /career/roadmap/:roleId/progress */
export function saveRoadmapProgress(roleId, payload) {
  return api.patch(endpoints.roadmapProgress(roleId), payload);
}

/** GET /results/:id */
export function getResult(id) {
  return api.get(endpoints.result(id));
}

/** POST /feedback */
export function sendFeedback(payload) {
  return api.post(endpoints.feedback, payload);
}

/** POST /admin/auth/login — { email, password }. Returns an admin session. */
export function adminLogin(payload) {
  return api.post(adminEndpoints.login, payload);
}

/** GET /admin/overview — platform metrics, charts and recent activity. */
export function getAdminOverview(params) {
  return api.get(adminEndpoints.overview, { params });
}

/** GET /admin/students — registered students. */
export function getAdminStudents(params) {
  return api.get(adminEndpoints.students, { params });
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

/** DELETE /admin/platform/:entity/:id */
export function deleteAdminPlatformItem(entity, id) {
  return api.delete(adminEndpoints.platformItemById(entity, id));
}

/** PATCH /admin/students/:id/status */
export function updateAdminStudentStatus(id, status) {
  return api.patch(adminEndpoints.studentStatus(id), { status });
}

/** GET /admin/feedback — feedback, ratings and reported issues. */
export function getAdminFeedback(params) {
  return api.get(adminEndpoints.feedback, { params });
}

/** PATCH /admin/feedback/:id */
export function updateAdminFeedbackStatus(id, payload) {
  return api.patch(adminEndpoints.feedbackStatus(id), payload);
}

/** PUT /admin/settings — admin profile and workspace preferences. */
export function updateAdminSettings(payload) {
  return api.put(adminEndpoints.settings, payload);
}

/** POST /admin/settings/password */
export function changeAdminPassword(payload) {
  return api.post(adminEndpoints.password, payload);
}

export default api;
