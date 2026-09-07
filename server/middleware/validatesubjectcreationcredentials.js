const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateSubjectCredentials = [
  body("subjectCode")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Subject Code cannot be empty")
    .matches(/^[A-Z]{2,4}[-_]?\d{3,4}[A-Z]?$/)
    .withMessage("Please provide a valid subject code (e.g., CS-101)"),
  body("name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty.")
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid Subject name using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    ),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = validateSubjectCredentials;
