/* eslint-disable no-console */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const { connectDB, disconnectDB } = require("./config/db");
const User = require("./models/User");
const Resume = require("./models/Resume");
const Analysis = require("./models/Analysis");
const Feedback = require("./models/Feedback");
const CareerRole = require("./models/CareerRole");
const Roadmap = require("./models/Roadmap");
const Category = require("./models/Category");
const Resource = require("./models/Resource");
const Activity = require("./models/Activity");
const { buildRoadmap } = require("./services/roadmapService");
const { analyzeText } = require("./services/resumeParser");
const { CATEGORIES, ROLES, RESOURCES, STUDENTS, FEEDBACK } = require("./seedData");

const RESET = String(process.env.SEED_RESET).toLowerCase() === "true";
const FORCE_PASSWORD = String(process.env.SEED_FORCE_PASSWORD).toLowerCase() === "true";
const DAY = 24 * 60 * 60 * 1000;

function mulberry32(seed) {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(20261213);

function pickSubset(items, ratio) {
  const shuffled = [...items].sort(() => random() - 0.5);
  return shuffled.slice(0, Math.max(0, Math.round(items.length * ratio)));
}

function monthsAgo(months) {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  date.setDate(1 + Math.floor(random() * 20));
  date.setHours(9 + Math.floor(random() * 8), Math.floor(random() * 60), 0, 0);
  return date;
}

function daysAgo(days) {
  return new Date(Date.now() - days * DAY - Math.floor(random() * 6) * 60 * 60 * 1000);
}

function buildResumeText(student, role, skills) {
  const [name, email, course, university] = student;
  const skillLine = skills.map((skill) => skill.name).join(", ");
  const projects = skills.slice(0, 3).map(
    (skill, index) =>
      `Project ${index + 1}: Built a ${skill.name} feature used by ${20 + Math.floor(random() * 300)} students. Improved load time by ${10 + Math.floor(random() * 40)}%.`
  );
  return [
    name,
    email,
    "Bengaluru, India | github.com/example | linkedin.com/in/example",
    `Education: B.Tech in ${course}, ${university}, 2027`,
    `Target role: ${role.title}`,
    `Technical Skills: ${skillLine}`,
    "Experience: Software Engineering Intern (6 months). Built REST APIs with Node.js, Express and MongoDB. Wrote unit tests with Jest.",
    ...projects,
    random() > 0.4 ? "Testing: Jest unit tests and Supertest API tests." : "Coursework: data structures, databases and operating systems.",
    random() > 0.5 ? "Deployed the project with Docker on a cloud host." : "Presented the project to a group of 30 students.",
  ].join("\n");
}

async function resetCollections() {
  await Promise.all([
    User.deleteMany({}),
    Resume.deleteMany({}),
    Analysis.deleteMany({}),
    Feedback.deleteMany({}),
    CareerRole.deleteMany({}),
    Roadmap.deleteMany({}),
    Category.deleteMany({}),
    Resource.deleteMany({}),
    Activity.deleteMany({}),
  ]);
}

async function upsertUser({ name, email, password, role, extra = {}, createdAt }) {
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name,
      email,
      password,
      role,
      status: "active",
      lastActive: createdAt || new Date(),
      ...extra,
    });
  } else if (FORCE_PASSWORD) {
    user.password = password;
    await user.save();
  }

  if (createdAt) {
    await User.collection.updateOne(
      { _id: user._id },
      { $set: { createdAt, lastActive: user.lastActive || createdAt } }
    );
  }
  return user;
}

async function seed() {
  const studentPassword = process.env.SEED_STUDENT_PASSWORD || "student123";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "admin123";
  const studentEmail = process.env.SEED_STUDENT_EMAIL || "aarav.sharma@example.com";
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@careerai.io";

  console.log(`[seed] starting${RESET ? " (reset)" : ""}`);
  await connectDB();
  if (RESET) await resetCollections();

  // Content
  for (const category of CATEGORIES) {
    await Category.findOneAndUpdate({ name: category.name }, category, { upsert: true, new: true });
  }
  for (const resource of RESOURCES) {
    await Resource.findOneAndUpdate({ title: resource.title }, resource, { upsert: true, new: true });
  }

  const roleDocs = {};
  for (const role of ROLES) {
    const doc = await CareerRole.findOneAndUpdate(
      { slug: role.slug },
      {
        ...role,
        requiredSkills: role.requiredSkills.map(([name, weight]) => ({ name, weight })),
        status: "Published",
      },
      { upsert: true, new: true, runValidators: true }
    );
    roleDocs[role.title] = doc;
  }

  // Accounts
  const admin = await upsertUser({
    name: "Priya Menon",
    email: adminEmail,
    password: adminPassword,
    role: "admin",
    extra: { department: "Career Operations", status: "active", lastLogin: new Date() },
  });
  console.log(`[seed] admin: ${admin.email}`);

  const studentDocs = [];
  for (let index = 0; index < STUDENTS.length; index += 1) {
    const [name, email, course, university, status, targetRole] = STUDENTS[index];
    const createdAt = monthsAgo(11 - Math.floor(index / 2.2));
    const user = await upsertUser({
      name: index === 0 ? "Aarav Sharma" : name,
      email: index === 0 ? studentEmail : email,
      password: studentPassword,
      role: "student",
      extra: {
        course,
        university,
        status,
        targetRole,
        graduationYear: index === 0 ? 2027 : 2026 + (index % 3),
        location: "Bengaluru, India",
        lastActive: status === "active" ? daysAgo(Math.floor(random() * 14)) : daysAgo(40 + Math.floor(random() * 30)),
      },
      createdAt,
    });
    studentDocs.push(user);
  }
  console.log(`[seed] students: ${studentDocs.length} (demo login ${studentEmail})`);

  // Roadmap templates
  for (const role of Object.values(roleDocs)) {
    const exists = await Roadmap.findOne({ roleSlug: role.slug, user: null });
    if (!exists) {
      const generated = buildRoadmap({
        role: role.toPublicJSON(),
        missingDetails: role.requiredSkills.map((skill) => ({
          name: skill.name,
          weight: skill.weight,
          priority: skill.weight >= 85 ? "Critical" : skill.weight >= 72 ? "Important" : "Helpful",
        })),
        resources: await Resource.find({ status: "Published" }),
      });
      await Roadmap.create({
        role: role._id,
        roleSlug: role.slug,
        user: null,
        roleTitle: generated.role,
        totalWeeks: generated.totalWeeks,
        summary: generated.summary,
        phases: generated.phases,
        status: "Published",
      });
    }
  }

  // Analyses (only when none exist, or after a reset)
  const existingAnalyses = await Analysis.countDocuments();
  if (existingAnalyses === 0) {
    let analysesCreated = 0;
    for (const student of studentDocs) {
      const role = roleDocs[student.targetRole] || roleDocs["Full Stack Developer"];
      const count = 1 + Math.floor(random() * 4);
      for (let index = 0; index < count; index += 1) {
        const ratio = 0.35 + random() * 0.55;
        const selected = pickSubset(role.requiredSkills, ratio);
        const extraSkills = pickSubset(
          ["Git", "JavaScript", "HTML/CSS", "Communication", "Docker", "TypeScript"],
          random() * 0.6
        ).map((name) => ({ name, weight: 60 }));

        const merged = [...selected, ...extraSkills].filter(
          (skill, position, list) => list.findIndex((item) => item.name === skill.name) === position
        );

        const text = buildResumeText(STUDENTS[0], role, merged);
        const result = analyzeText({ text, role });
        const analyzedAt = daysAgo(Math.floor(random() * 80));

        const resume = await Resume.create({
          user: student._id,
          fileName: `${student.name.toLowerCase().replace(/\s+/g, "-")}-resume.pdf`,
          storedName: "seed-sample.pdf",
          filePath: "seed://sample",
          fileSize: 180000 + Math.floor(random() * 200000),
          text,
          textLength: text.length,
          pages: 1,
          status: "analyzed",
        });
        await Resume.collection.updateOne({ _id: resume._id }, { $set: { createdAt: analyzedAt, updatedAt: analyzedAt } });

        const analysis = await Analysis.create({
          user: student._id,
          resume: resume._id,
          role: role._id,
          fileName: resume.fileName,
          fileSize: resume.fileSize,
          targetRole: role.title,
          score: result.score,
          scoreBand: result.scoreBand,
          summary: result.summary,
          keywordMatch: result.keywordMatch,
          skills: result.skills,
          categoryScores: result.categoryScores,
          strengths: result.strengths,
          improvements: result.improvements,
          suggestions: result.suggestions,
          matchedSkills: result.matchedSkills,
          missingSkills: result.missingSkills,
          experience: result.experience,
          analysisSource: "rules",
          analysisNotice:
            "Rule-based analysis: computed from the text of your PDF with keyword and structure rules. No AI model was used.",
          status: "completed",
          analyzedAt,
        });
        await Analysis.collection.updateOne({ _id: analysis._id }, { $set: { createdAt: analyzedAt, updatedAt: analyzedAt } });
        analysesCreated += 1;
      }
    }
    console.log(`[seed] analyses: ${analysesCreated}`);
  } else {
    console.log(`[seed] analyses: kept ${existingAnalyses} existing records`);
  }

  // Personal roadmaps for a few students so completion stats are real.
  for (const student of studentDocs.slice(0, 8)) {
    const role = roleDocs[student.targetRole] || roleDocs["Full Stack Developer"];
    const exists = await Roadmap.findOne({ roleSlug: role.slug, user: student._id });
    if (exists) continue;
    const template = await Roadmap.findOne({ roleSlug: role.slug, user: null });
    if (!template) continue;

    const phases = template.phases.map((phase, phaseIndex) => ({
      id: phase.id,
      title: phase.title,
      description: phase.description,
      duration: phase.duration,
      level: phase.level,
      topics: phase.topics.map((topic, topicIndex) => ({
        name: topic.name,
        done: phaseIndex < 2 ? random() > 0.4 : topicIndex === 0 && random() > 0.6,
      })),
      resources: phase.resources,
      project: phase.project,
    }));

    await Roadmap.create({
      role: role._id,
      roleSlug: role.slug,
      user: student._id,
      roleTitle: template.roleTitle,
      totalWeeks: template.totalWeeks,
      summary: template.summary,
      phases,
      status: "Published",
    });
  }

  // Feedback
  if ((await Feedback.countDocuments()) === 0) {
    for (const [name, type, rating, category, message, status] of FEEDBACK) {
      const student = studentDocs.find((item) => item.name === name);
      const createdAt = daysAgo(Math.floor(random() * 20));
      const feedback = await Feedback.create({
        student: student?._id,
        studentName: name,
        studentEmail: student?.email || "",
        type,
        rating,
        category,
        message,
        status,
        resolvedAt: status === "Resolved" ? createdAt : undefined,
      });
      await Feedback.collection.updateOne({ _id: feedback._id }, { $set: { createdAt, updatedAt: createdAt } });
    }
    console.log(`[seed] feedback: ${FEEDBACK.length}`);
  }

  // Activity feed (only when empty, or after reset)
  if ((await Activity.countDocuments()) === 0) {
    const activities = [];
    for (const student of studentDocs) {
      activities.push({
        user: student._id,
        actor: student.name,
        action: "created an account",
        target: student.targetRole || "CareerAI student",
        type: "account",
        createdAt: student.createdAt,
        updatedAt: student.createdAt,
      });
    }

    const analyses = await Analysis.find().populate("user", "name").sort({ analyzedAt: -1 }).limit(40);
    for (const analysis of analyses) {
      if (!analysis.user) continue;
      activities.push({
        user: analysis.user._id,
        actor: analysis.user.name,
        action: "analyzed a resume",
        target: analysis.targetRole,
        type: "resume",
        createdAt: analysis.analyzedAt,
        updatedAt: analysis.analyzedAt,
      });
      activities.push({
        user: analysis.user._id,
        actor: analysis.user.name,
        action: "requested career recommendations",
        target: analysis.targetRole,
        type: "recommendation",
        createdAt: new Date(analysis.analyzedAt.getTime() + 15 * 60 * 1000),
        updatedAt: new Date(analysis.analyzedAt.getTime() + 15 * 60 * 1000),
      });
    }

    const feedbackItems = await Feedback.find().sort({ createdAt: -1 });
    for (const item of feedbackItems) {
      activities.push({
        user: item.student,
        actor: item.studentName,
        action: item.type === "Issue" ? "reported an issue" : "submitted feedback",
        target: item.category,
        type: item.type === "Issue" ? "issue" : "feedback",
        createdAt: item.createdAt,
        updatedAt: item.createdAt,
      });
    }

    activities.push({
      user: admin._id,
      actor: admin.name,
      action: "published a roadmap update",
      target: "Full Stack Developer",
      type: "content",
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    });

    await Activity.collection.insertMany(activities);
    console.log(`[seed] activities: ${activities.length}`);
  }

  console.log("[seed] done");
  console.log(`[seed] student login: ${studentEmail} / ${studentPassword}`);
  console.log(`[seed] admin login:   ${adminEmail} / ${adminPassword}`);
  console.log("[seed] These are development credentials. Change them before deployment.");

  await disconnectDB();
}

seed().catch(async (error) => {
  console.error("[seed] failed:", error);
  try {
    await mongoose.connection.close();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
