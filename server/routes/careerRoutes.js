const express = require("express");
const { body } = require("express-validator");
const careerController = require("../controllers/careerController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../middleware/errorMiddleware");

const router = express.Router();

router.use(protect);

router.get("/roles", asyncHandler(careerController.getRoles));
router.get("/role/:roleId", asyncHandler(careerController.getRole));

router.post(
  "/recommend",
  [body("skills").optional().isArray().withMessage("skills must be an array."), validate],
  asyncHandler(careerController.recommend)
);

router.get("/roadmap/:roleId", asyncHandler(careerController.getRoadmap));
router.patch("/roadmap/:roleId/progress", asyncHandler(careerController.updateProgress));
router.put("/roadmap/:roleId/progress", asyncHandler(careerController.updateProgress));

router.get("/results/latest", asyncHandler(careerController.latestResult));
router.get("/results/history", asyncHandler(careerController.listResultHistory));

module.exports = router;
