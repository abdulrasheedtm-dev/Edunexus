const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateAcademicYearUpdateCredentials = [
  body("oldLabel")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Old label cannot be empty")
    .matches(/^\d{4}-\d{4}$/)
    .withMessage("Old label must be in the format YYYY-YYYY"),
  body("newLabel")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("New label cannot be empty")
    .matches(/^\d{4}-\d{4}$/)
    .withMessage("New label must be in the format YYYY-YYYY"),
  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid ISO date (YYYY-MM-DD)")
    .toDate(),
  body("endDate")
    .optional()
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
module.exports = validateAcademicYearUpdateCredentials;
