const { validationResult } = require("express-validator");

/** Turn express-validator results into a 422 response. */
function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((error) => ({
    field: error.path,
    message: error.msg,
  }));

  return res.status(422).json({
    message: errors[0]?.message || "The submitted data is not valid.",
    errors,
  });
}

module.exports = { validate };
