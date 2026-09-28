const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const instituteCreationValidator = [
  body("institutionCode")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("InstituteCode should not be empty ")
    .matches(/^[A-Z]{3,4}-\d{4}$/)
    .withMessage("InstituteCode should only contain letters and numbers"),
  body("name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty.")
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid institution name using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    ),
  body("email")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Email cannot be empty")
    .isEmail()
    .withMessage("Invalid email")
    .normalizeEmail(),
  body("phone")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Phone cannot be empty")
    .matches(/^\+?[\d\s\-()]{7,15}$/)
    .withMessage("Please enter a valid number."),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = instituteCreationValidator;
