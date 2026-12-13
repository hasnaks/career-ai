const express = require("express");
const { body } = require("express-validator");
const feedbackController = require("../controllers/feedbackController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../middleware/errorMiddleware");
const { FEEDBACK_TYPES } = require("../config/constants");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  [
    body("message").trim().isLength({ min: 3, max: 2000 }).withMessage("Write a short message (3 to 2000 characters)."),
    body("type").optional().isIn(FEEDBACK_TYPES).withMessage("Type must be Feedback, Rating or Issue."),
    body("rating").optional({ nullable: true }).isInt({ min: 1, max: 5 }).withMessage("Rating must be 1 to 5."),
    body("category").optional().isString().isLength({ max: 80 }),
    validate,
  ],
  asyncHandler(feedbackController.createFeedback)
);

router.get("/mine", asyncHandler(feedbackController.myFeedback));

module.exports = router;
