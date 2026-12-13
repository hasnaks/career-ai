const Feedback = require("../models/Feedback");
const Activity = require("../models/Activity");

/** POST /api/feedback — a student sends feedback, a rating or an issue. */
async function createFeedback(req, res) {
  const rating = req.body.rating === undefined || req.body.rating === null ? undefined : Number(req.body.rating);
  if (rating !== undefined && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    return res.status(422).json({ message: "Rating must be a whole number from 1 to 5." });
  }

  const feedback = await Feedback.create({
    student: req.user._id,
    studentName: req.user.name,
    studentEmail: req.user.email,
    type: req.body.type || "Feedback",
    rating,
    category: String(req.body.category || "General").trim(),
    message: String(req.body.message || "").trim(),
  });

  await Activity.log({
    user: req.user._id,
    actor: req.user.name,
    action: feedback.type === "Issue" ? "reported an issue" : "submitted feedback",
    target: feedback.category,
    type: feedback.type === "Issue" ? "issue" : "feedback",
  });

  return res.status(201).json(feedback.toPublicJSON());
}

async function myFeedback(req, res) {
  const items = await Feedback.find({ student: req.user._id }).sort({ createdAt: -1 }).limit(50);
  return res.json({ items: items.map((item) => item.toPublicJSON()), total: items.length });
}

module.exports = { createFeedback, myFeedback };
