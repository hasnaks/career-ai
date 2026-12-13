const express = require("express");
const careerController = require("../controllers/careerController");
const { protect } = require("../middleware/authMiddleware");
const { asyncHandler } = require("../middleware/errorMiddleware");

const router = express.Router();

// GET /api/results/:id — an analysis id, or "roadmap-<roleSlug>".
router.get("/:id", protect, asyncHandler(careerController.getResult));

module.exports = router;
