const { query, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateDepartmentCode = [
  query("departmentCode")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Department Code cannot be empty")
    .matches(/^[A-Z0-9]{2,6}$/)
    .withMessage("Enter a valid Department code"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = validateDepartmentCode;
