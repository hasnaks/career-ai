const express = require("express");
const { body } = require("express-validator");
const skillController = require("../controllers/skillController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { asyncHandler } = require("../middleware/errorMiddleware");

const router = express.Router();

router.use(protect);

router.get("/catalog", asyncHandler(skillController.getCatalog));

router.post(
  "/gap",
  [
    body("roleId").optional({ nullable: true }).isString().withMessage("roleId must be a string."),
    body("skills").optional().isArray().withMessage("skills must be an array."),
    validate,
  ],
  asyncHandler(skillController.gap)
);

module.exports = router;
