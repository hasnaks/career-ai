process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-only-secret-do-not-use-in-production";
process.env.AI_ENABLED = "false";
process.env.MONGODB_DB = "careerai_test";

const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const createApp = require("../app");
const { connectDB, disconnectDB } = require("../config/db");
const User = require("../models/User");
const Category = require("../models/Category");
const CareerRole = require("../models/CareerRole");
const { CATEGORIES, ROLES } = require("../seedData");
const { buildPdf, SAMPLE_RESUME } = require("./makePdf");

const TEST_URI = process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/careerai_test";

let server;
let baseUrl;
let studentToken;
let otherStudentToken;
let adminToken;
let analysisId;
let resumeId;

async function apiRequest(path, { method = "GET", token, body, form, origin } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (origin) headers.Origin = origin;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: form || (body !== undefined ? JSON.stringify(body) : undefined),
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();
  return { status: response.status, body: payload, headers: response.headers };
}

// Delete the documents instead of dropping the database. Atlas database users
// have the readWrite role, which can drop collections but not the database.
async function clearTestDatabase() {
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
}

test.before(async () => {
  await connectDB({ uri: TEST_URI, timeoutMs: 10000 });
  await clearTestDatabase();

  for (const category of CATEGORIES) await Category.create(category);
  for (const role of ROLES) {
    await CareerRole.create({
      ...role,
      requiredSkills: role.requiredSkills.map(([name, weight]) => ({ name, weight })),
      status: "Published",
    });
  }

  await User.create({
    name: "Test Admin",
    email: "admin@test.local",
    password: "AdminPass123",
    role: "admin",
    status: "active",
  });
  await User.create({
    name: "Test Student",
    email: "student@test.local",
    password: "StudentPass123",
    role: "student",
    status: "active",
    targetRole: "Full Stack Developer",
  });

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await clearTestDatabase();
  await disconnectDB();
});

test("health endpoint responds", async () => {
  const { status, body } = await apiRequest("/health");
  assert.equal(status, 200);
  assert.equal(body.status, "ok");
  assert.equal(body.aiEnabled, false);
});

test("Helmet sets security headers without imposing a content security policy", async () => {
  const { status, headers } = await apiRequest("/health");
  assert.equal(status, 200);
  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.equal(headers.get("x-frame-options"), "SAMEORIGIN");
  assert.equal(headers.get("content-security-policy"), null);
  assert.equal(headers.get("strict-transport-security"), null);
});

test("development CORS allows localhost on a non-default port", async () => {
  const origin = "http://localhost:4317";
  const { status, headers } = await apiRequest("/health", { origin });
  assert.equal(status, 200);
  assert.equal(headers.get("access-control-allow-origin"), origin);
});

test("production CORS allows configured origins only and accepts originless requests", async () => {
  const previousNodeEnv = process.env.NODE_ENV;
  const previousClientOrigin = process.env.CLIENT_ORIGIN;
  let productionServer;

  try {
    process.env.NODE_ENV = "production";
    process.env.CLIENT_ORIGIN = "https://careerai.example";
    const app = createApp();
    await new Promise((resolve) => {
      productionServer = app.listen(0, "127.0.0.1", resolve);
    });
    const productionUrl = `http://127.0.0.1:${productionServer.address().port}/api/health`;

    const allowed = await fetch(productionUrl, { headers: { Origin: "https://careerai.example" } });
    assert.equal(allowed.headers.get("access-control-allow-origin"), "https://careerai.example");

    for (const origin of ["http://localhost:5173", "http://127.0.0.1:4317", "https://other.example"]) {
      const rejected = await fetch(productionUrl, { headers: { Origin: origin } });
      assert.equal(rejected.headers.get("access-control-allow-origin"), null);
    }

    const originless = await fetch(productionUrl);
    assert.equal(originless.status, 200);
  } finally {
    if (productionServer) await new Promise((resolve) => productionServer.close(resolve));
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
    if (previousClientOrigin === undefined) delete process.env.CLIENT_ORIGIN;
    else process.env.CLIENT_ORIGIN = previousClientOrigin;
  }
});

test("student registration returns a token and a student role", async () => {
  const { status, body } = await apiRequest("/auth/student/register", {
    method: "POST",
    body: {
      name: "New Student",
      email: "new.student@test.local",
      password: "NewStudent123",
      course: "Computer Science",
      university: "Test University",
      role: "admin", // must be ignored
    },
  });

  assert.equal(status, 201);
  assert.ok(body.token);
  assert.equal(body.role, "student");
  assert.equal(body.userId, undefined);
  assert.equal(body.user.role, "student");

  otherStudentToken = body.token;
});

test("duplicate registration is rejected", async () => {
  const { status, body } = await apiRequest("/auth/student/register", {
    method: "POST",
    body: { name: "New Student", email: "new.student@test.local", password: "NewStudent123" },
  });
  assert.equal(status, 409);
  assert.match(body.message, /already exists/i);
});

test("student login works and invalid credentials fail", async () => {
  const ok = await apiRequest("/auth/student/login", {
    method: "POST",
    body: { email: "student@test.local", password: "StudentPass123" },
  });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.token);
  studentToken = ok.body.token;

  const bad = await apiRequest("/auth/student/login", {
    method: "POST",
    body: { email: "student@test.local", password: "wrong-password" },
  });
  assert.equal(bad.status, 401);

  const unknown = await apiRequest("/auth/student/login", {
    method: "POST",
    body: { email: "nobody@test.local", password: "StudentPass123" },
  });
  assert.equal(unknown.status, 401);
  assert.equal(unknown.body.message, bad.body.message);
});

test("admin login is separate from student login", async () => {
  const studentPath = await apiRequest("/admin/auth/login", {
    method: "POST",
    body: { email: "student@test.local", password: "StudentPass123" },
  });
  assert.equal(studentPath.status, 401);

  const ok = await apiRequest("/admin/auth/login", {
    method: "POST",
    body: { email: "admin@test.local", password: "AdminPass123" },
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.role, "admin");
  adminToken = ok.body.token;
});

test("protected routes reject missing tokens and wrong roles", async () => {
  const noToken = await apiRequest("/auth/me");
  assert.equal(noToken.status, 401);

  const me = await apiRequest("/auth/me", { token: studentToken });
  assert.equal(me.status, 200);
  assert.equal(me.body.email, "student@test.local");

  const studentOnAdmin = await apiRequest("/admin/overview", { token: studentToken });
  assert.equal(studentOnAdmin.status, 403);

  const forged = await apiRequest("/admin/overview", { token: "not-a-real-token" });
  assert.equal(forged.status, 401);
});

test("non-PDF upload is rejected", async () => {
  const form = new FormData();
  form.append("resume", new Blob(["hello, not a pdf"], { type: "text/plain" }), "notes.txt");

  const { status, body } = await apiRequest("/resume/upload", { method: "POST", token: studentToken, form });
  assert.equal(status, 400);
  assert.match(body.message, /PDF/i);
});

test("PDF upload extracts text", async () => {
  const form = new FormData();
  const pdf = buildPdf(SAMPLE_RESUME);
  form.append("resume", new Blob([pdf], { type: "application/pdf" }), "aarav-sharma-resume.pdf");

  const { status, body } = await apiRequest("/resume/upload", { method: "POST", token: studentToken, form });
  assert.equal(status, 201);
  assert.ok(body.resumeId);
  assert.ok(body.textLength > 100);
  resumeId = body.resumeId;
});

test("resume analysis returns the shape the frontend uses", async () => {
  const { status, body } = await apiRequest("/resume/analyze", {
    method: "POST",
    token: studentToken,
    body: { resumeId, fileName: "aarav-sharma-resume.pdf" },
  });

  assert.equal(status, 201);
  assert.equal(body.analysisSource, "rules");
  assert.match(body.analysisNotice, /No AI model was used/i);
  assert.ok(body.score > 0 && body.score <= 100);
  assert.ok(Array.isArray(body.skills) && body.skills.length > 3);
  assert.ok(body.skills.some((skill) => skill.name === "React"));
  assert.ok(body.keywordMatch.found > 0);
  assert.ok(Array.isArray(body.categoryScores) && body.categoryScores.length > 0);
  assert.equal(typeof body.strengths[0].title, "string");
  assert.ok(["High", "Medium", "Low"].includes(body.suggestions[0].impact));
  assert.equal(body.targetRole, "Full Stack Developer");

  analysisId = body.id;
});

test("analysis result access is limited to its owner", async () => {
  const owner = await apiRequest(`/results/${analysisId}`, { token: studentToken });
  assert.equal(owner.status, 200);
  assert.equal(owner.body.id, analysisId);

  const other = await apiRequest(`/results/${analysisId}`, { token: otherStudentToken });
  assert.equal(other.status, 403);

  const admin = await apiRequest(`/results/${analysisId}`, { token: adminToken });
  assert.equal(admin.status, 200);
});

test("skill gap returns roles, matched and missing skills", async () => {
  const catalogue = await apiRequest("/skills/gap", {
    method: "POST",
    token: studentToken,
    body: { roleId: null, skills: [] },
  });
  assert.equal(catalogue.status, 200);
  assert.equal(catalogue.body.roles.length, ROLES.length);

  const gap = await apiRequest("/skills/gap", {
    method: "POST",
    token: studentToken,
    body: { roleId: "full-stack", skills: ["JavaScript", "React", { name: "Node.js", level: 64 }] },
  });
  assert.equal(gap.status, 200);
  assert.equal(gap.body.role.id, "full-stack");
  assert.ok(gap.body.match > 0);
  assert.ok(gap.body.matchedSkills.includes("React"));
  assert.ok(gap.body.missingSkills.includes("Docker") === false);
  assert.ok(gap.body.missingSkills.includes("SQL"));
  assert.ok(gap.body.missingDetails.every((item) => ["Critical", "Important", "Helpful"].includes(item.priority)));
});

test("career recommendations are ranked by match", async () => {
  const { status, body } = await apiRequest("/career/recommend", {
    method: "POST",
    token: studentToken,
    body: { skills: ["JavaScript", "React", "HTML/CSS", "Node.js", "Git"] },
  });

  assert.equal(status, 200);
  assert.equal(body.recommendations.length, ROLES.length);
  const matches = body.recommendations.map((role) => role.match);
  assert.deepEqual(matches, [...matches].sort((a, b) => b - a));
  assert.ok(body.recommendations[0].explanation);
});

test("roadmap is created, saved and progress persists", async () => {
  const first = await apiRequest("/career/roadmap/full-stack", { token: studentToken });
  assert.equal(first.status, 200, JSON.stringify(first.body));
  assert.ok(first.body.phases.length > 0);
  assert.equal(first.body.progress, 0);

  const phase = first.body.phases[0];
  const topic = phase.topics[0];

  const updated = await apiRequest("/career/roadmap/full-stack/progress", {
    method: "PATCH",
    token: studentToken,
    body: { phaseId: phase.id, topicName: topic.name, done: true },
  });
  assert.equal(updated.status, 200);
  assert.ok(updated.body.progress > 0);

  const again = await apiRequest("/career/roadmap/full-stack", { token: studentToken });
  assert.equal(again.body.progress, updated.body.progress);
  assert.equal(again.body.phases[0].topics[0].done, true);

  const viaResults = await apiRequest("/results/roadmap-full-stack", { token: studentToken });
  assert.equal(viaResults.status, 200);
  assert.equal(viaResults.body.roleId, "full-stack");
});

test("admin overview, students and analytics use database records", async () => {
  const overview = await apiRequest("/admin/overview", { token: adminToken });
  assert.equal(overview.status, 200);
  assert.equal(overview.body.metrics.length, 4);
  assert.equal(overview.body.userGrowth.length, 12);
  assert.ok(overview.body.metrics.find((metric) => metric.id === "resumes").value >= 1);

  const students = await apiRequest("/admin/students?search=Test%20Student&page=1&limit=1", { token: adminToken });
  assert.equal(students.status, 200);
  assert.equal(students.body.students.length, 1);
  assert.equal(students.body.students[0].email, "student@test.local");
  assert.ok(students.body.counts.total >= 2);

  const analytics = await apiRequest("/admin/resume-analytics", { token: adminToken });
  assert.equal(analytics.status, 200);
  assert.ok(analytics.body.totals.successful >= 1);
  assert.ok(analytics.body.history.some((item) => item.fileName === "aarav-sharma-resume.pdf"));
  assert.ok(analytics.body.topSkills.length > 0);

  const insights = await apiRequest("/admin/career-insights", { token: adminToken });
  assert.equal(insights.status, 200);
  assert.equal(insights.body.stats.length, 4);
  assert.ok(Array.isArray(insights.body.missingSkills));
});

test("admin can deactivate a student, and the student is then blocked", async () => {
  const list = await apiRequest("/admin/students?search=new.student", { token: adminToken });
  const id = list.body.students[0].id;

  const deactivate = await apiRequest(`/admin/students/${id}/status`, {
    method: "PATCH",
    token: adminToken,
    body: { status: "inactive" },
  });
  assert.equal(deactivate.status, 200);
  assert.equal(deactivate.body.status, "inactive");

  const blocked = await apiRequest("/auth/student/login", {
    method: "POST",
    body: { email: "new.student@test.local", password: "NewStudent123" },
  });
  assert.equal(blocked.status, 403);

  const activate = await apiRequest(`/admin/students/${id}/status`, {
    method: "PATCH",
    token: adminToken,
    body: { status: "active" },
  });
  assert.equal(activate.status, 200);
});

test("feedback flows from student to admin with status updates", async () => {
  const created = await apiRequest("/feedback", {
    method: "POST",
    token: studentToken,
    body: { type: "Issue", rating: 2, category: "Upload", message: "The upload failed on my phone." },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, "Open");

  const list = await apiRequest("/admin/feedback?search=phone", { token: adminToken });
  assert.equal(list.status, 200);
  assert.ok(list.body.items.some((item) => item.id === created.body.id));
  assert.ok(list.body.summary.openIssues >= 1);

  const resolved = await apiRequest(`/admin/feedback/${created.body.id}`, {
    method: "PATCH",
    token: adminToken,
    body: { status: "Resolved", adminNote: "Fixed in the next release." },
  });
  assert.equal(resolved.status, 200);
  assert.equal(resolved.body.status, "Resolved");
  assert.ok(resolved.body.resolvedAt);
});

test("admin platform management creates, lists and deletes content", async () => {
  const created = await apiRequest("/admin/platform/categories", {
    method: "POST",
    token: adminToken,
    body: { name: "Testing Category", description: "Created by the API test." },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, "Draft");

  const platform = await apiRequest("/admin/platform", { token: adminToken });
  assert.equal(platform.status, 200);
  assert.ok(platform.body.categories.some((item) => item.name === "Testing Category"));
  assert.ok(platform.body.roles.length >= 5);

  const deleted = await apiRequest(`/admin/platform/categories/${created.body.id}`, {
    method: "DELETE",
    token: adminToken,
  });
  assert.equal(deleted.status, 200);
});

test("admin settings read and update the real profile", async () => {
  const current = await apiRequest("/admin/settings", { token: adminToken });
  assert.equal(current.status, 200);
  assert.equal(current.body.profile.email, "admin@test.local");

  const updated = await apiRequest("/admin/settings", {
    method: "PUT",
    token: adminToken,
    body: {
      profile: { name: "Test Admin", department: "Operations" },
      notifications: { issues: false },
      security: { sessionTimeout: "4 hours" },
    },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.profile.department, "Operations");
  assert.equal(updated.body.notifications.issues, false);
  assert.equal(updated.body.security.sessionTimeout, "4 hours");
});

test("CSV export returns a text/csv file", async () => {
  const response = await fetch(`${baseUrl}/admin/export/resume-analytics`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/csv/);
  const text = await response.text();
  assert.match(text, /Student/);
});
