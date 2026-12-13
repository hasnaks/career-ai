const express = require("express");
const { body } = require("express-validator");
const resumeController = require("../controllers/resumeController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../middleware/errorMiddleware");
const { upload } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.use(protect);

router.post("/upload", upload.single("resume"), asyncHandler(resumeController.uploadResume));

router.post(
  "/analyze",
  [body("resumeId").isString().notEmpty().withMessage("Provide the uploaded resumeId."), validate],
  asyncHandler(resumeController.analyzeResume)
);

router.get("/", asyncHandler(resumeController.listResumes));
router.get("/:id", asyncHandler(resumeController.getResume));
router.delete("/:id", asyncHandler(resumeController.deleteResume));

module.exports = router;
