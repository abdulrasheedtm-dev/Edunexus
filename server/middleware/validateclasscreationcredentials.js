const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateClassCredentials = [
  body("classCode")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Class Code cannot be empty")
    .matches(/^[A-Z]{2,4}[-_]?\d{3,4}([-_]?[A-Z0-9]{1,4})?$/)
    .withMessage("Enter a valid Class code"),
  body("name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty.")
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid Class name using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    ),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = validateClassCredentials;
