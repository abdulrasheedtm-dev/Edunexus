const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const AllowedRoles = ["principal", "admin", "accountant", "hod", "teacher"];
const validateUserCredentials = [
  body("name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty.")
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid name using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    ),
  body("email")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Email cannot be empty")
    .isEmail()
    .withMessage("Invalid email")
    .normalizeEmail(),
  body("password")
    .isString()
    .notEmpty()
    .withMessage("password can not be empty"),
  body("role")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Role cannot be empty")
    .isIn(AllowedRoles)
    .withMessage(
      "Invalid role provided. Valid roles are [principal, admin, accountant, hod, teacher]",
    ),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = validateUserCredentials;
