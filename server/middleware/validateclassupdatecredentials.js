const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateClassUpdateCredentials = [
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
module.exports = validateClassUpdateCredentials;
