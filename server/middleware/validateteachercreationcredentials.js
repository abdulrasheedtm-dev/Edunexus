const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateTeacherCredentials = [
  body("name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty.")
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid name using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    ),
  body("dateOfBirth")
    .isISO8601()
    .notEmpty()
    .withMessage("Date Of Birth cannot be empty.")
    .matches(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/)
    .withMessage("Please enter a valid Date of Birth (YYYY-MM-DD)")
    .toDate(),
  body("contactInformation")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Contact Information cannot be empty")
    .matches(/^\+?[\d\s\-()]{7,15}$/)
    .withMessage("Please enter a valid number."),
  body("joiningDate")
    .isISO8601()
    .notEmpty()
    .withMessage("Joining date cannot be empty.")
    .matches(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/)
    .withMessage("Please enter a valid joining date (YYYY-MM-DD)")
    .toDate(),
  body("qualification")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("qualification cannot be empty.")
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid qualification using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    )
    .toArray(),
  body("qualification")
    .isArray({ min: 1 })
    .withMessage("At least one qualification is required"),
  body("qualification.*")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("qualification cannot be empty.")
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid qualification using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    ),
  body("specialization")
    .isString()
    .trim()
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid specialization using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    ),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = validateTeacherCredentials;
