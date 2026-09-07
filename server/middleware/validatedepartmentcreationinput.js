const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateDepartmentCredentials = [
  body("departmentCode")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Department Code cannot be empty")
    .matches(/^[A-Z0-9]{2,6}$/)
    .withMessage("Enter a valid Department code"),
  body("name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty.")
    .matches(/^[\p{L}\p{N}\s&.,'()\-\/]+$/u)
    .withMessage(
      "Please enter a valid department name using only letters, numbers, spaces, and standard punctuation (&, ., ', -, /).",
    ),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = validateDepartmentCredentials;
