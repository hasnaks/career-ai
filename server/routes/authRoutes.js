const express = require("express");
const { body } = require("express-validator");
const authController = require("../controllers/authController");
const { validate } = require("../middleware/validate");
const { protect } = require("../middleware/authMiddleware");
const { asyncHandler } = require("../middleware/errorMiddleware");

const router = express.Router();

const emailRule = body("email").isEmail().withMessage("Enter a valid email address.").normalizeEmail();
const passwordRule = body("password").isString().isLength({ min: 8 }).withMessage("Password must be at least 8 characters.");

router.post(
  "/student/register",
  [
    body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Enter your full name."),
    emailRule,
    passwordRule,
    body("graduationYear").optional().isInt({ min: 2000, max: 2100 }).withMessage("Enter a valid graduation year."),
    validate,
  ],
  asyncHandler(authController.registerStudent)
);

router.post(
  "/student/login",
  [emailRule, body("password").isString().notEmpty().withMessage("Enter your password."), validate],
  asyncHandler(authController.studentLogin)
);

// Alias used by the current frontend (src/services/api.js).
router.post(
  "/login",
  [emailRule, body("password").isString().notEmpty().withMessage("Enter your password."), validate],
  asyncHandler(authController.studentLogin)
);

// Alias for the admin sign-in. The canonical path is POST /api/admin/auth/login.
router.post(
  "/admin/login",
  [emailRule, body("password").isString().notEmpty().withMessage("Enter your password."), validate],
  asyncHandler(authController.adminLogin)
);

router.get("/me", protect, asyncHandler(authController.me));
router.post("/logout", protect, asyncHandler(authController.logout));
router.put(
  "/password",
  protect,
  [
    body("currentPassword").isString().notEmpty().withMessage("Enter your current password."),
    body("newPassword").isString().isLength({ min: 8 }).withMessage("The new password must be at least 8 characters."),
    validate,
  ],
  asyncHandler(authController.changePassword)
);

module.exports = router;
