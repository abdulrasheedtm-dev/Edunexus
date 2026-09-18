const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateAssessmentCredentials = [
  body("title")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty.")
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid Title using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    ),
  body("assessmentType")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("AssessmentType cannot be empty."),
  body("assessmentDate")
    .isISO8601({ strict: true })
    .notEmpty()
    .withMessage("Assessment date cannot be empty.")
    .matches(/^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/)
    .withMessage(
      "Invalid date format. Please use YYYY-MM-DD (e.g., 2026-09-18).",
    )
    .toDate(),
  body("maximumMark")
    .isInt({ gt: 0 })
    .withMessage("Maximum mark must be greater than 0"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = validateAssessmentCredentials;
