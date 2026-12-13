const express = require("express");
const { body } = require("express-validator");
const adminController = require("../controllers/adminController");
const authController = require("../controllers/authController");
const { adminOnly } = require("../middleware/adminMiddleware");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../middleware/errorMiddleware");
const { FEEDBACK_STATUSES, USER_STATUSES } = require("../config/constants");

const router = express.Router();

// Public admin sign-in. Everything below this line requires an admin token.
router.post(
  "/auth/login",
  [
    body("email").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
    body("password").isString().notEmpty().withMessage("Enter your password."),
    validate,
  ],
  asyncHandler(authController.adminLogin)
);

router.use(adminOnly);

router.get("/me", asyncHandler(authController.me));

router.get("/overview", asyncHandler(adminController.overview));

router.get("/students", asyncHandler(adminController.students));
router.get("/students/:id", asyncHandler(adminController.studentDetail));
router.patch(
  "/students/:id/status",
  [body("status").isIn(USER_STATUSES).withMessage("Invalid account status."), validate],
  asyncHandler(adminController.updateStudentStatus)
);
router.put(
  "/students/:id/status",
  [body("status").isIn(USER_STATUSES).withMessage("Invalid account status."), validate],
  asyncHandler(adminController.updateStudentStatus)
);

router.get("/resume-analytics", asyncHandler(adminController.resumeAnalytics));
router.get("/career-insights", asyncHandler(adminController.careerInsights));

router.get("/platform", asyncHandler(adminController.platform));
router.get("/platform-management", asyncHandler(adminController.platform)); // alias
router.post("/platform/:entity", asyncHandler(adminController.savePlatformItem));
router.put("/platform/:entity/:id", asyncHandler(adminController.savePlatformItem));
router.patch("/platform/:entity/:id", asyncHandler(adminController.savePlatformItem));
router.delete("/platform/:entity/:id", asyncHandler(adminController.deletePlatformItem));

router.get("/feedback", asyncHandler(adminController.feedbackList));
router.patch(
  "/feedback/:id",
  [body("status").isIn(FEEDBACK_STATUSES).withMessage("Invalid feedback status."), validate],
  asyncHandler(adminController.updateFeedbackStatus)
);
router.put(
  "/feedback/:id",
  [body("status").isIn(FEEDBACK_STATUSES).withMessage("Invalid feedback status."), validate],
  asyncHandler(adminController.updateFeedbackStatus)
);

router.get("/settings", asyncHandler(adminController.getSettings));
router.put("/settings", asyncHandler(adminController.updateSettings));
router.post(
  "/settings/password",
  [
    body("currentPassword").isString().notEmpty().withMessage("Enter your current password."),
    body("newPassword").isString().isLength({ min: 8 }).withMessage("The new password must be at least 8 characters."),
    validate,
  ],
  asyncHandler(authController.changePassword)
);

router.get("/export/overview", asyncHandler(adminController.exportOverview));
router.get("/export/resume-analytics", asyncHandler(adminController.exportResumeAnalytics));

module.exports = router;
