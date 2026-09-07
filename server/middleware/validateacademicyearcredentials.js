const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateAcademicYearCredentials = [
  body("label")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Label cannot be empty")
    .matches(/^\d{4}-\d{4}$/)
    .withMessage("Label must be in the format YYYY-YYYY"),
  body("startDate")
    .isISO8601()
    .withMessage("Start date must be a valid ISO date (YYYY-MM-DD)")
    .toDate(),
  body("endDate")
    .isISO8601()
    .withMessage("End date must be a valid ISO date (YYYY-MM-DD)")
    .toDate(),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = validateAcademicYearCredentials;
