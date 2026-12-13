const mongoose = require("mongoose");
const User = require("../models/User");
const Resume = require("../models/Resume");
const Analysis = require("../models/Analysis");
const Feedback = require("../models/Feedback");
const CareerRole = require("../models/CareerRole");
const Roadmap = require("../models/Roadmap");
const Category = require("../models/Category");
const Resource = require("../models/Resource");
const Activity = require("../models/Activity");
const { USER_STATUSES, FEEDBACK_STATUSES } = require("../config/constants");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const DAY = 24 * 60 * 60 * 1000;
const WEEK = 7 * DAY;

function daysAgo(days) {
  return new Date(Date.now() - days * DAY);
}

function percentDelta(current, previous) {
  if (!previous) return current ? "+100%" : "0%";
  const value = ((current - previous) / previous) * 100;
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

function relativeTime(date) {
  const diff = Date.now() - new Date(date).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function monthLabel(date) {
  return new Date(date).toLocaleString("en-US", { month: "short" });
}

function lastMonths(count) {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  start.setMonth(start.getMonth() - (count - 1));

  const buckets = [];
  for (let index = 0; index < count; index += 1) {
    const date = new Date(start);
    date.setMonth(start.getMonth() + index);
    buckets.push({
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      month: monthLabel(date),
      students: 0,
      active: 0,
    });
  }
  return buckets;
}

function keyForDate(date) {
  const value = new Date(date);
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}`;
}

function weekBuckets(count) {
  const buckets = [];
  const now = Date.now();
  for (let index = count - 1; index >= 0; index -= 1) {
    const start = now - index * WEEK;
    buckets.push({ start: start - WEEK, week: `W${count - index}`, uploads: 0, analyses: 0 });
  }
  return buckets;
}

function initialsFor(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

async function analysisCountsByUser() {
  const rows = await Analysis.aggregate([{ $group: { _id: "$user", count: { $sum: 1 } } }]);
  return new Map(rows.map((row) => [row._id.toString(), row.count]));
}

function studentJSON(user, analyses = 0) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    course: user.course || "Not set",
    university: user.university || "Not set",
    registeredAt: user.createdAt,
    lastActive: user.lastActive,
    status: user.status,
    analyses,
    targetRole: user.targetRole || "Not set",
    initials: initialsFor(user.name),
  };
}

function csv(rows) {
  return rows
    .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

async function overview(req, res) {
  const since30 = daysAgo(30);
  const since60 = daysAgo(60);

  const [
    totalStudents,
    previousStudents,
    activeStudents,
    previousActive,
    totalAnalyses,
    previousAnalyses,
    recommendations,
    previousRecommendations,
    openIssues,
    averageScore,
    roadmapTotals,
    weeklyActive,
    recentRegistrations,
    recentActivity,
    uploadsThisWeek,
    analysesThisWeek,
  ] = await Promise.all([
    User.countDocuments({ role: "student" }),
    User.countDocuments({ role: "student", createdAt: { $lt: since30 } }),
    User.countDocuments({ role: "student", lastActive: { $gte: since30 } }),
    User.countDocuments({ role: "student", lastActive: { $gte: since60, $lt: since30 } }),
    Analysis.countDocuments({ status: "completed" }),
    Analysis.countDocuments({ status: "completed", analyzedAt: { $lt: since30 } }),
    Activity.countDocuments({ type: "recommendation" }),
    Activity.countDocuments({ type: "recommendation", createdAt: { $lt: since30 } }),
    Feedback.countDocuments({ type: "Issue", status: "Open" }),
    Analysis.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, avg: { $avg: "$score" } } },
    ]),
    Roadmap.aggregate([
      { $match: { user: { $ne: null } } },
      { $unwind: "$phases" },
      { $unwind: "$phases.topics" },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          done: { $sum: { $cond: ["$phases.topics.done", 1, 0] } },
        },
      },
    ]),
    User.countDocuments({ role: "student", lastActive: { $gte: daysAgo(7) } }),
    User.find({ role: "student" }).sort({ createdAt: -1 }).limit(5),
    Activity.find().sort({ createdAt: -1 }).limit(6),
    Resume.countDocuments({ createdAt: { $gte: daysAgo(7) } }),
    Analysis.countDocuments({ analyzedAt: { $gte: daysAgo(7) } }),
  ]);

  const avgScore = averageScore[0]?.avg ? Math.round(averageScore[0].avg) : 0;
  const roadmapRow = roadmapTotals[0] || { total: 0, done: 0 };
  const roadmapCompletion = roadmapRow.total
    ? Math.round((roadmapRow.done / roadmapRow.total) * 100)
    : 0;

  const metrics = [
    {
      id: "students",
      label: "Total registered students",
      value: totalStudents,
      delta: percentDelta(totalStudents, previousStudents),
      trend: totalStudents >= previousStudents ? "up" : "down",
      helper: "vs. 30 days ago",
      accent: "#2447F0",
      icon: "users",
    },
    {
      id: "active",
      label: "Active users (30 days)",
      value: activeStudents,
      delta: percentDelta(activeStudents, previousActive),
      trend: activeStudents >= previousActive ? "up" : "down",
      helper: totalStudents ? `${Math.round((activeStudents / totalStudents) * 100)}% of all students` : "No students yet",
      accent: "#7A5AF8",
      icon: "activity",
    },
    {
      id: "resumes",
      label: "Total resumes analysed",
      value: totalAnalyses,
      delta: percentDelta(totalAnalyses, previousAnalyses),
      trend: totalAnalyses >= previousAnalyses ? "up" : "down",
      helper: `Average score ${avgScore}/100`,
      accent: "#0F8A63",
      icon: "file",
    },
    {
      id: "recommendations",
      label: "Career recommendations",
      value: recommendations,
      delta: percentDelta(recommendations, previousRecommendations),
      trend: recommendations >= previousRecommendations ? "up" : "down",
      helper: "Generated from skill matches",
      accent: "#C2771E",
      icon: "compass",
    },
  ];

  const usage = [
    { id: "session", label: "Average session", value: "—", helper: "Not tracked by the API yet" },
    { id: "weekly", label: "Weekly active", value: weeklyActive.toLocaleString("en-IN"), helper: totalStudents ? `${Math.round((weeklyActive / totalStudents) * 100)}% of registered students` : "No students yet" },
    { id: "uploads", label: "Analyses this week", value: analysesThisWeek.toLocaleString("en-IN"), helper: `${uploadsThisWeek} resume uploads` },
    { id: "completion", label: "Roadmap completion", value: `${roadmapCompletion}%`, helper: "Across saved student roadmaps" },
  ];

  // Growth history from real records.
  const months = lastMonths(12);
  const monthMap = new Map(months.map((bucket) => [bucket.key, bucket]));
  const studentUsers = await User.find({ role: "student" }).select("createdAt lastActive");

  for (const student of studentUsers) {
    const createdBucket = monthMap.get(keyForDate(student.createdAt));
    if (createdBucket) createdBucket.students += 1;
    if (student.lastActive) {
      const activeBucket = monthMap.get(keyForDate(student.lastActive));
      if (activeBucket) activeBucket.active += 1;
    }
  }

  const weeks = weekBuckets(12);
  const [resumeRows, analysisRows] = await Promise.all([
    Resume.find({ createdAt: { $gte: new Date(Date.now() - 12 * WEEK) } }).select("createdAt"),
    Analysis.find({ analyzedAt: { $gte: new Date(Date.now() - 12 * WEEK) } }).select("analyzedAt"),
  ]);

  for (const row of resumeRows) {
    const time = new Date(row.createdAt).getTime();
    const bucket = [...weeks].reverse().find((item) => time > item.start);
    if (bucket) bucket.uploads += 1;
  }
  for (const row of analysisRows) {
    const time = new Date(row.analyzedAt).getTime();
    const bucket = [...weeks].reverse().find((item) => time > item.start);
    if (bucket) bucket.analyses += 1;
  }

  const registrationsToday = await User.countDocuments({
    role: "student",
    createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
  });

  const notifications = [
    {
      id: "n_registrations",
      title: `${registrationsToday} new student registration${registrationsToday === 1 ? "" : "s"} today`,
      detail: totalStudents ? `${totalStudents} students in total.` : "No students yet.",
      time: "Today",
      unread: registrationsToday > 0,
    },
    {
      id: "n_issues",
      title: `${openIssues} open issue${openIssues === 1 ? "" : "s"}`,
      detail: openIssues ? "Review the feedback queue." : "No open issues.",
      time: "Live",
      unread: openIssues > 0,
    },
    {
      id: "n_analyses",
      title: `${analysesThisWeek} analyses completed this week`,
      detail: `${uploadsThisWeek} resume uploads in the same period.`,
      time: "This week",
      unread: false,
    },
  ];

  return res.json({
    metrics,
    usage,
    userGrowth: months,
    resumeActivity: weeks.map(({ week, uploads, analyses }) => ({ week, uploads, analyses })),
    recentRegistrations: recentRegistrations.map((user) => studentJSON(user)),
    recentActivity: recentActivity.map((item) => ({
      id: item._id.toString(),
      actor: item.actor,
      action: item.action,
      target: item.target,
      time: relativeTime(item.createdAt),
      type: item.type,
    })),
    notifications,
    generatedAt: new Date().toISOString(),
  });
}

// ---------------------------------------------------------------------------
// Students
// ---------------------------------------------------------------------------

async function students(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const hasPaging = Boolean(req.query.page || req.query.limit);
  const limit = hasPaging ? Math.min(100, Math.max(1, Number(req.query.limit) || 10)) : 0;

  const filter = { role: "student" };
  if (req.query.status && req.query.status !== "all" && USER_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const search = String(req.query.search || "").trim();
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [
      { name: pattern },
      { email: pattern },
      { course: pattern },
      { university: pattern },
      { targetRole: pattern },
    ];
  }

  const query = User.find(filter).sort({ createdAt: -1 });
  if (hasPaging) query.skip((page - 1) * limit).limit(limit);

  const [users, total, allStudents, analyses] = await Promise.all([
    query,
    User.countDocuments(filter),
    User.find({ role: "student" }).select("status"),
    analysisCountsByUser(),
  ]);

  const counts = allStudents.reduce(
    (acc, user) => {
      acc[user.status] = (acc[user.status] || 0) + 1;
      return acc;
    },
    { total: allStudents.length, active: 0, inactive: 0, pending: 0 }
  );

  return res.json({
    students: users.map((user) => studentJSON(user, analyses.get(user._id.toString()) || 0)),
    total,
    page,
    limit: hasPaging ? limit : total,
    pages: hasPaging ? Math.ceil(total / limit) || 1 : 1,
    counts,
  });
}

async function studentDetail(req, res) {
  const user = await User.findOne({ _id: req.params.id, role: "student" });
  if (!user) return res.status(404).json({ message: "Student not found." });

  const analyses = await Analysis.find({ user: user._id }).sort({ analyzedAt: -1 }).limit(10);
  return res.json({
    ...studentJSON(user, await Analysis.countDocuments({ user: user._id })),
    graduationYear: user.graduationYear,
    location: user.location,
    recentAnalyses: analyses.map((item) => ({
      id: item._id.toString(),
      fileName: item.fileName,
      targetRole: item.targetRole,
      score: item.score,
      status: item.status,
      date: item.analyzedAt,
    })),
  });
}

async function updateStudentStatus(req, res) {
  const { status } = req.body;
  if (!USER_STATUSES.includes(status)) {
    return res.status(422).json({ message: `Status must be one of: ${USER_STATUSES.join(", ")}.` });
  }

  const user = await User.findOne({ _id: req.params.id, role: "student" });
  if (!user) return res.status(404).json({ message: "Student not found." });

  user.status = status;
  await user.save();

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: status === "active" ? "activated a student account" : "deactivated a student account",
    target: user.name,
    type: "account",
  });

  return res.json(studentJSON(user, await Analysis.countDocuments({ user: user._id })));
}

// ---------------------------------------------------------------------------
// Resume analytics
// ---------------------------------------------------------------------------

async function resumeAnalytics(req, res) {
  const [uploaded, successful, failedResumes, failedAnalyses, analyses, failedDocs, topSkills, commonGaps, scoreRows] =
    await Promise.all([
      Resume.countDocuments(),
      Analysis.countDocuments({ status: "completed" }),
      Resume.countDocuments({ status: "failed" }),
      Analysis.countDocuments({ status: "failed" }),
      Analysis.find().populate("user", "name email").sort({ analyzedAt: -1 }).limit(100),
      Resume.find({ status: "failed" }).populate("user", "name email").sort({ createdAt: -1 }).limit(50),
      Analysis.aggregate([
        { $unwind: "$skills" },
        { $group: { _id: "$skills.name", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Analysis.aggregate([
        { $unwind: "$missingSkills" },
        { $group: { _id: "$missingSkills", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Analysis.aggregate([
        { $match: { status: "completed" } },
        {
          $bucket: {
            groupBy: "$score",
            boundaries: [0, 40, 55, 70, 85, 101],
            default: "other",
            output: { count: { $sum: 1 } },
          },
        },
      ]),
    ]);

  const failed = failedResumes + failedAnalyses;
  const totalOutcomes = successful + failed;
  const successRate = totalOutcomes ? Math.round((successful / totalOutcomes) * 1000) / 10 : 0;

  const history = [
    ...analyses.map((item) => ({
      id: item._id.toString(),
      student: item.user?.name || "Deleted student",
      fileName: item.fileName,
      role: item.targetRole,
      score: item.score,
      status: "successful",
      date: item.analyzedAt,
    })),
    ...failedDocs.map((item) => ({
      id: item._id.toString(),
      student: item.user?.name || "Deleted student",
      fileName: item.fileName,
      role: "—",
      score: 0,
      status: "failed",
      date: item.createdAt,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const weeks = weekBuckets(12);
  const [resumeRows, analysisRows] = await Promise.all([
    Resume.find({ createdAt: { $gte: new Date(Date.now() - 12 * WEEK) } }).select("createdAt"),
    Analysis.find({ analyzedAt: { $gte: new Date(Date.now() - 12 * WEEK) } }).select("analyzedAt"),
  ]);
  for (const row of resumeRows) {
    const time = new Date(row.createdAt).getTime();
    const bucket = [...weeks].reverse().find((item) => time > item.start);
    if (bucket) bucket.uploads += 1;
  }
  for (const row of analysisRows) {
    const time = new Date(row.analyzedAt).getTime();
    const bucket = [...weeks].reverse().find((item) => time > item.start);
    if (bucket) bucket.analyses += 1;
  }

  const bands = [
    { band: "0–39", count: 0 },
    { band: "40–54", count: 0 },
    { band: "55–69", count: 0 },
    { band: "70–84", count: 0 },
    { band: "85–100", count: 0 },
  ];
  const bandByBoundary = { 0: 0, 40: 1, 55: 2, 70: 3, 85: 4 };
  for (const row of scoreRows) {
    const index = bandByBoundary[row._id];
    if (index !== undefined) bands[index].count += row.count;
  }

  return res.json({
    totals: { uploaded, successful, failed, successRate },
    history,
    topSkills: topSkills.map((row) => ({ name: row._id, count: row.count })),
    commonGaps: commonGaps.map((row) => ({ name: row._id, count: row.count })),
    scoreDistribution: bands,
    activity: weeks.map(({ week, uploads, analyses: count }) => ({ week, uploads, analyses: count })),
    generatedAt: new Date().toISOString(),
  });
}

// ---------------------------------------------------------------------------
// Career insights
// ---------------------------------------------------------------------------

async function careerInsights(req, res) {
  const [roleDocs, studentDocs, recommendationRows, analyses, missingSkills, activeRoles] = await Promise.all([
    CareerRole.find().select("title slug status"),
    User.find({ role: "student" }).select("targetRole"),
    Activity.aggregate([
      { $match: { type: "recommendation" } },
      { $group: { _id: "$target", recommendations: { $sum: 1 } } },
      { $sort: { recommendations: -1 } },
    ]),
    Analysis.find({ status: "completed" }).select("targetRole score"),
    Analysis.aggregate([
      { $unwind: "$missingSkills" },
      { $group: { _id: "$missingSkills", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    CareerRole.countDocuments({ status: "Published" }),
  ]);

  const avgScore = analyses.length
    ? Math.round(analyses.reduce((sum, item) => sum + item.score, 0) / analyses.length)
    : 0;

  const pathCounts = new Map();
  for (const student of studentDocs) {
    const path = student.targetRole || "Not selected";
    pathCounts.set(path, (pathCounts.get(path) || 0) + 1);
  }
  const totalStudents = studentDocs.length || 1;
  const careerPaths = [...pathCounts.entries()]
    .map(([path, count]) => ({ path, students: count, share: Math.round((count / totalStudents) * 100) }))
    .sort((a, b) => b.students - a.students);

  const recommendationTotal = recommendationRows.reduce((sum, row) => sum + row.recommendations, 0);
  const topPath = careerPaths[0];

  const avgMatchByRole = new Map();
  for (const row of recommendationRows) {
    const scores = analyses.filter((item) => item.targetRole === row._id).map((item) => item.score);
    avgMatchByRole.set(
      row._id,
      scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0
    );
  }

  const topRoles = recommendationRows.map((row) => {
    const role = roleDocs.find((item) => item.title === row._id);
    return {
      id: role?.slug || row._id,
      role: row._id,
      recommendations: row.recommendations,
      avgMatch: avgMatchByRole.get(row._id) || 0,
    };
  });

  const roleToInterest = (roleTitle = "") => {
    const value = roleTitle.toLowerCase();
    if (value.includes("data")) return "Data & analytics";
    if (value.includes("ai") || value.includes("ml") || value.includes("machine")) return "AI & machine learning";
    if (value.includes("front") || value.includes("back") || value.includes("full") || value.includes("web")) {
      return "Web development";
    }
    if (value.includes("cloud") || value.includes("devops")) return "Cloud & DevOps";
    return "Other / not selected";
  };

  const interestCounts = new Map();
  for (const student of studentDocs) {
    const label = roleToInterest(student.targetRole);
    interestCounts.set(label, (interestCounts.get(label) || 0) + 1);
  }
  const interests = [...interestCounts.entries()]
    .map(([name, count]) => ({ name, value: Math.round((count / totalStudents) * 100) }))
    .sort((a, b) => b.value - a.value);

  const stats = [
    {
      id: "total",
      label: "Recommendations generated",
      value: recommendationTotal,
      helper: `${roleDocs.filter((role) => role.status === "Published").length} published roles`,
    },
    {
      id: "match",
      label: "Average resume score",
      value: `${avgScore}%`,
      helper: "Across completed analyses",
    },
    {
      id: "path",
      label: "Most popular path",
      value: topPath ? topPath.path : "—",
      helper: topPath ? `${topPath.share}% of students` : "No target roles selected yet",
    },
    { id: "roles", label: "Active career paths", value: activeRoles, helper: "Published role profiles" },
  ];

  return res.json({
    stats,
    topRoles,
    careerPaths,
    interests,
    missingSkills: missingSkills.map((row) => ({ name: row._id, count: row.count })),
    generatedAt: new Date().toISOString(),
  });
}

// ---------------------------------------------------------------------------
// Platform management
// ---------------------------------------------------------------------------

const ENTITIES = {
  categories: "categories",
  roles: "roles",
  roadmaps: "roadmaps",
  resources: "resources",
};

async function platform(req, res) {
  const [categories, roles, roadmaps, resources] = await Promise.all([
    Category.find().sort({ createdAt: 1 }),
    CareerRole.find().sort({ createdAt: 1 }),
    Roadmap.find({ user: null }).sort({ createdAt: 1 }),
    Resource.find().sort({ createdAt: 1 }),
  ]);

  return res.json({
    categories: categories.map((category) =>
      category.toPublicJSON(roles.filter((role) => role.category === category.name).length)
    ),
    roles: roles.map((role) => ({
      id: role.slug,
      title: role.title,
      category: role.category,
      demand: role.demand,
      skills: role.requiredSkills.map((skill) => skill.name),
      status: role.status,
      updatedAt: role.updatedAt,
    })),
    roadmaps: roadmaps.map((roadmap) => ({
      id: roadmap._id.toString(),
      role: roadmap.roleTitle,
      weeks: roadmap.totalWeeks,
      phases: roadmap.phases.length,
      topics: roadmap.phases.reduce((sum, phase) => sum + (phase.topics?.length || 0), 0),
      status: roadmap.status,
      updatedAt: roadmap.updatedAt,
    })),
    resources: resources.map((resource) => resource.toPublicJSON()),
    generatedAt: new Date().toISOString(),
  });
}

async function savePlatformItem(req, res) {
  const entity = ENTITIES[req.params.entity];
  if (!entity) {
    return res.status(404).json({ message: "Unknown platform entity. Use categories, roles, roadmaps or resources." });
  }

  const payload = req.body || {};
  let saved;

  if (entity === "categories") {
    const data = {
      name: String(payload.name || "").trim(),
      description: String(payload.description || "").trim(),
      ...(payload.status ? { status: payload.status } : {}),
    };
    if (!data.name) return res.status(422).json({ message: "Category name is required." });

    saved =
      payload.id && mongoose.isValidObjectId(payload.id)
        ? await Category.findByIdAndUpdate(payload.id, data, { new: true, runValidators: true })
        : await Category.create(data);
    if (!saved) return res.status(404).json({ message: "Category not found." });
  }

  if (entity === "roles") {
    const existingRole = payload.id
      ? await CareerRole.findOne({
          $or: [
            { slug: String(payload.id).toLowerCase() },
            ...(mongoose.isValidObjectId(payload.id) ? [{ _id: payload.id }] : []),
          ],
        })
      : null;

    const skills = Array.isArray(payload.requiredSkills)
      ? payload.requiredSkills
      : Array.isArray(payload.skills)
        ? payload.skills.map((name) => ({
            name,
            weight:
              existingRole?.requiredSkills.find(
                (skill) => skill.name.toLowerCase() === String(name).toLowerCase()
              )?.weight ?? 70,
          }))
        : undefined;

    const data = {
      ...(payload.title ? { title: String(payload.title).trim() } : {}),
      ...(payload.description !== undefined ? { description: String(payload.description) } : {}),
      ...(payload.category ? { category: String(payload.category).trim() } : {}),
      ...(payload.demand ? { demand: String(payload.demand).trim() } : {}),
      ...(payload.growth !== undefined ? { growth: String(payload.growth) } : {}),
      ...(payload.salary !== undefined ? { salary: String(payload.salary) } : {}),
      ...(skills ? { requiredSkills: skills } : {}),
      ...(payload.status ? { status: payload.status } : {}),
    };

    if (payload.id) {
      saved = await CareerRole.findOneAndUpdate(
        { $or: [{ slug: String(payload.id).toLowerCase() }, ...(mongoose.isValidObjectId(payload.id) ? [{ _id: payload.id }] : [])] },
        data,
        { new: true, runValidators: true }
      );
    } else {
      if (!data.title) return res.status(422).json({ message: "Role title is required." });
      const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      saved = await CareerRole.create({ slug, ...data, status: data.status || "Draft" });
    }
    if (!saved) return res.status(404).json({ message: "Career role not found." });
  }

  if (entity === "roadmaps") {
    const data = {
      ...(payload.summary !== undefined ? { summary: String(payload.summary) } : {}),
      ...(payload.weeks ? { totalWeeks: Number(payload.weeks) } : {}),
      ...(payload.status ? { status: payload.status } : {}),
    };
    saved = await Roadmap.findOneAndUpdate({ _id: payload.id, user: null }, data, { new: true, runValidators: true });
    if (!saved) return res.status(404).json({ message: "Roadmap template not found." });
  }

  if (entity === "resources") {
    const data = {
      title: String(payload.title || "").trim(),
      type: String(payload.type || "Guide").trim(),
      duration: String(payload.duration || "Self-paced").trim(),
      skill: String(payload.skill || "General").trim(),
      ...(payload.url !== undefined ? { url: String(payload.url) } : {}),
      ...(payload.status ? { status: payload.status } : {}),
    };
    if (!data.title) return res.status(422).json({ message: "Resource title is required." });

    saved =
      payload.id && mongoose.isValidObjectId(payload.id)
        ? await Resource.findByIdAndUpdate(payload.id, data, { new: true, runValidators: true })
        : await Resource.create(data);
    if (!saved) return res.status(404).json({ message: "Resource not found." });
  }

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: payload.id ? "updated platform content" : "created platform content",
    target: `${entity}: ${saved.name || saved.title || saved.roleTitle}`,
    type: "content",
  });

  return res.status(payload.id ? 200 : 201).json(saved.toPublicJSON());
}

async function deletePlatformItem(req, res) {
  const entity = ENTITIES[req.params.entity];
  if (!entity) return res.status(404).json({ message: "Unknown platform entity." });

  const maps = { categories: Category, roles: CareerRole, roadmaps: Roadmap, resources: Resource };
  const Model = maps[entity];
  const filter = { _id: req.params.id };
  if (entity === "roadmaps") filter.user = null;

  const deleted = await Model.findOneAndDelete(filter);
  if (!deleted) return res.status(404).json({ message: "Item not found." });

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: "deleted platform content",
    target: `${entity}: ${deleted.name || deleted.title || deleted.roleTitle || deleted._id}`,
    type: "content",
  });

  return res.json({ message: "Deleted.", id: req.params.id });
}

// ---------------------------------------------------------------------------
// Feedback
// ---------------------------------------------------------------------------

async function feedbackList(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const filter = {};

  if (req.query.type && req.query.type !== "all") filter.type = req.query.type;
  if (req.query.status && req.query.status !== "all") filter.status = req.query.status;

  const search = String(req.query.search || "").trim();
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ studentName: pattern }, { message: pattern }, { category: pattern }];
  }

  const [items, total, allItems] = await Promise.all([
    Feedback.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Feedback.countDocuments(filter),
    Feedback.find().select("rating type status"),
  ]);

  const rated = allItems.filter((item) => item.rating);
  const averageRating = rated.length
    ? Math.round((rated.reduce((sum, item) => sum + item.rating, 0) / rated.length) * 10) / 10
    : 0;

  return res.json({
    summary: {
      averageRating,
      totalFeedback: allItems.length,
      openIssues: allItems.filter((item) => item.type === "Issue" && item.status === "Open").length,
      resolvedIssues: allItems.filter((item) => item.type === "Issue" && item.status === "Resolved").length,
    },
    items: items.map((item) => item.toPublicJSON()),
    total,
    page,
    limit,
    pages: Math.ceil(total / limit) || 1,
  });
}

async function updateFeedbackStatus(req, res) {
  const { status, adminNote } = req.body;
  if (!FEEDBACK_STATUSES.includes(status)) {
    return res.status(422).json({ message: `Status must be one of: ${FEEDBACK_STATUSES.join(", ")}.` });
  }

  const feedback = await Feedback.findById(req.params.id);
  if (!feedback) return res.status(404).json({ message: "Feedback not found." });

  feedback.status = status;
  if (adminNote !== undefined) feedback.adminNote = String(adminNote).slice(0, 1000);
  feedback.resolvedAt = status === "Resolved" ? new Date() : undefined;
  feedback.resolvedBy = status === "Resolved" ? req.user._id : undefined;
  await feedback.save();

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: `marked feedback as ${status.toLowerCase()}`,
    target: feedback.studentName,
    type: feedback.type === "Issue" ? "issue" : "feedback",
  });

  return res.json(feedback.toPublicJSON());
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

async function getSettings(req, res) {
  return res.json({
    profile: {
      id: req.user._id.toString(),
      name: req.user.name,
      email: req.user.email,
      role: "Platform Admin",
      department: req.user.department || "Career Operations",
      initials: initialsFor(req.user.name),
      lastLogin: req.user.lastLogin,
    },
    notifications: req.user.notifications,
    security: req.user.security,
  });
}

async function updateSettings(req, res) {
  const { profile = {}, notifications, security } = req.body;

  if (profile.name !== undefined) {
    if (!String(profile.name).trim()) return res.status(422).json({ message: "Name is required." });
    req.user.name = String(profile.name).trim();
  }
  if (profile.email !== undefined) {
    const email = String(profile.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(422).json({ message: "Enter a valid email address." });
    }
    const taken = await User.findOne({ email, _id: { $ne: req.user._id } });
    if (taken) return res.status(409).json({ message: "That email is already in use." });
    req.user.email = email;
  }
  if (profile.department !== undefined) req.user.department = String(profile.department).trim();

  if (notifications && typeof notifications === "object") {
    const current =
      typeof req.user.notifications?.toObject === "function"
        ? req.user.notifications.toObject()
        : req.user.notifications;
    req.user.notifications = { ...current, ...notifications };
  }
  if (security && typeof security === "object") {
    const { twoFactor, loginAlerts, sessionTimeout } = security;
    if (twoFactor !== undefined) req.user.security.twoFactor = Boolean(twoFactor);
    if (loginAlerts !== undefined) req.user.security.loginAlerts = Boolean(loginAlerts);
    if (sessionTimeout !== undefined) req.user.security.sessionTimeout = String(sessionTimeout);
  }

  await req.user.save();

  return res.json({
    message: "Settings saved.",
    profile: {
      id: req.user._id.toString(),
      name: req.user.name,
      email: req.user.email,
      role: "Platform Admin",
      department: req.user.department,
      initials: initialsFor(req.user.name),
    },
    notifications: req.user.notifications,
    security: req.user.security,
  });
}

// ---------------------------------------------------------------------------
// CSV exports
// ---------------------------------------------------------------------------

async function exportOverview(req, res) {
  const [students, analyses, recommendations, resumes] = await Promise.all([
    User.countDocuments({ role: "student" }),
    Analysis.countDocuments({ status: "completed" }),
    Activity.countDocuments({ type: "recommendation" }),
    Resume.countDocuments(),
  ]);

  const rows = [
    ["CareerAI platform overview"],
    ["Generated", new Date().toISOString()],
    [],
    ["Metric", "Value"],
    ["Registered students", students],
    ["Completed analyses", analyses],
    ["Career recommendations", recommendations],
    ["Resume uploads", resumes],
  ];

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="careerai-overview.csv"');
  return res.send(csv(rows));
}

async function exportResumeAnalytics(req, res) {
  const analyses = await Analysis.find().populate("user", "name").sort({ analyzedAt: -1 }).limit(1000);
  const rows = [
    ["Student", "File", "Target role", "Score", "Status", "Analysed"],
    ...analyses.map((item) => [
      item.user?.name || "Deleted student",
      item.fileName,
      item.targetRole,
      item.score,
      item.status,
      item.analyzedAt.toISOString(),
    ]),
  ];

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="careerai-resume-analyses.csv"');
  return res.send(csv(rows));
}

module.exports = {
  overview,
  students,
  studentDetail,
  updateStudentStatus,
  resumeAnalytics,
  careerInsights,
  platform,
  savePlatformItem,
  deletePlatformItem,
  feedbackList,
  updateFeedbackStatus,
  getSettings,
  updateSettings,
  exportOverview,
  exportResumeAnalytics,
};
