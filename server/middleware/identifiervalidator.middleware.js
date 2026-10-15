const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const identifiervalidator = [
  body("instituteCode")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("instituteCode can not be empty")
    .matches(/^[A-Z]{3,4}-\d{4}$/)
    .withMessage(
      "Institution code must be in the format: 3 to 4 uppercase letters followed by a hyphen and 4 digits (e.g., UNIV-1024).",
    ),
  body("email")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Email cannot be empty")
    .isEmail()
    .withMessage("Invalid email")
    .toLowerCase(),
  body("password")
    .isString()
    .notEmpty()
    .withMessage("password can not be empty"),
  (req, res, next) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
      return next(new InvalidRequestError(error.array()));
    }
    next();
  },
];
module.exports = identifiervalidator;
