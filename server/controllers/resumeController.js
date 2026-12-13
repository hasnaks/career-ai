const Resume = require("../models/Resume");
const Analysis = require("../models/Analysis");
const CareerRole = require("../models/CareerRole");
const Activity = require("../models/Activity");
const User = require("../models/User");
const { extractPdfText, analyzeText } = require("../services/resumeParser");
const { analyzeResume: aiAnalyze } = require("../services/aiService");
const { isPdfBuffer, savePdfBuffer, removeFile } = require("../middleware/uploadMiddleware");
const { DEFAULT_TARGET_ROLE, ANALYSIS_SOURCE, ANALYSIS_NOTICE } = require("../config/constants");

function parsePagination(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

async function findRoleForRequest({ roleId, targetRole }) {
  if (roleId) {
    const bySlug = await CareerRole.findOne({ slug: String(roleId).toLowerCase() });
    if (bySlug) return bySlug;
    if (/^[a-f\d]{24}$/i.test(String(roleId))) {
      const byId = await CareerRole.findById(roleId);
      if (byId) return byId;
    }
  }

  const wanted = String(targetRole || "").trim();
  if (wanted) {
    const byTitle = await CareerRole.findOne({ title: new RegExp(`^${wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
    if (byTitle) return byTitle;
  }

  return (
    (await CareerRole.findOne({ title: DEFAULT_TARGET_ROLE })) ||
    (await CareerRole.findOne({ status: "Published" }).sort({ createdAt: 1 }))
  );
}

async function uploadResume(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "Choose a PDF resume to upload." });
  }

  if (!isPdfBuffer(req.file.buffer)) {
    return res.status(400).json({ message: "That file is not a real PDF. Upload a .pdf file." });
  }

  let parsed;
  try {
    parsed = await extractPdfText(req.file.buffer);
  } catch (error) {
    console.error("[resume] PDF extraction failed:", error.message);
    parsed = null;
  }

  if (!parsed || parsed.text.replace(/\s/g, "").length < 40) {
    const failed = await Resume.create({
      user: req.user._id,
      fileName: req.file.originalname,
      storedName: "not-stored",
      filePath: "not-stored",
      fileSize: req.file.size,
      status: "failed",
      error: "No readable text found in the PDF.",
    });

    return res.status(422).json({
      message:
        "We could not read text from this PDF. It may be a scanned image. Upload a text-based PDF or add text to the file.",
      resumeId: failed._id.toString(),
    });
  }

  const { storedName, filePath } = savePdfBuffer(req.file.buffer);

  const resume = await Resume.create({
    user: req.user._id,
    fileName: req.file.originalname,
    storedName,
    filePath,
    fileSize: req.file.size,
    text: parsed.text,
    textLength: parsed.text.length,
    pages: parsed.pages,
    status: "uploaded",
  });

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: "uploaded a resume",
    target: req.file.originalname,
    type: "resume",
  });

  return res.status(201).json({
    ...resume.toPublicJSON(),
    preview: parsed.text.slice(0, 280),
  });
}

async function analyzeResume(req, res) {
  const { resumeId } = req.body;
  if (!resumeId) {
    return res.status(400).json({ message: "Provide the resumeId returned by the upload endpoint." });
  }

  const resume = await Resume.findOne({ _id: resumeId, user: req.user._id }).select("+text");
  if (!resume) {
    return res.status(404).json({ message: "Resume not found. Upload it again." });
  }
  if (resume.status === "failed" || !resume.text || resume.text.length < 40) {
    return res.status(422).json({ message: "This resume has no readable text to analyse. Upload another PDF." });
  }

  const role = await findRoleForRequest({
    roleId: req.body.roleId,
    targetRole: req.body.targetRole || req.user.targetRole,
  });
  if (!role) {
    return res.status(503).json({ message: "No career roles are available. Ask an admin to add roles." });
  }

  const rulesResult = analyzeText({ text: resume.text, role });

  let result = rulesResult;
  let analysisSource = ANALYSIS_SOURCE.RULES;
  let analysisNotice = ANALYSIS_NOTICE;

  // The AI path is optional. On any failure the rules result is returned and
  // labelled as rule-based.
  const ai = await aiAnalyze(resume.text, rulesResult, role.title);
  if (ai.ok && ai.data) {
    result = {
      ...ai.data,
      skills: rulesResult.skills,
      categoryScores: rulesResult.categoryScores,
      keywordMatch: rulesResult.keywordMatch,
      matchedSkills: rulesResult.matchedSkills,
      missingSkills: rulesResult.missingSkills,
      experience: rulesResult.experience,
    };
    analysisSource = ANALYSIS_SOURCE.AI;
    analysisNotice = ai.notice;
  } else if (ai.notice) {
    analysisNotice = ai.notice;
  }

  const analysis = await Analysis.create({
    user: req.user._id,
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
    analysisSource,
    analysisNotice,
    status: "completed",
    analyzedAt: new Date(),
  });

  resume.status = "analyzed";
  resume.error = "";
  await resume.save();

  await User.updateOne(
    { _id: req.user._id },
    { $set: { targetRole: role.title, lastActive: new Date() } }
  );

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: "analyzed a resume",
    target: role.title,
    type: "resume",
  });

  return res.status(201).json(analysis.toResultJSON());
}

async function listResumes(req, res) {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { user: req.user._id };

  const [items, total] = await Promise.all([
    Resume.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Resume.countDocuments(filter),
  ]);

  return res.json({
    resumes: items.map((item) => item.toPublicJSON()),
    total,
    page,
    limit,
    pages: Math.ceil(total / limit) || 1,
  });
}

async function getResume(req, res) {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) return res.status(404).json({ message: "Resume not found." });

  const latest = await Analysis.findOne({ resume: resume._id, user: req.user._id }).sort({ analyzedAt: -1 });
  return res.json({
    ...resume.toPublicJSON(),
    latestAnalysis: latest ? latest.toResultJSON() : null,
  });
}

async function deleteResume(req, res) {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) return res.status(404).json({ message: "Resume not found." });

  removeFile(resume.filePath);
  await Analysis.deleteMany({ resume: resume._id, user: req.user._id });
  await resume.deleteOne();

  return res.json({ message: "Resume deleted." });
}

module.exports = {
  uploadResume,
  analyzeResume,
  listResumes,
  getResume,
  deleteResume,
  findRoleForRequest,
};
