const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validateSubjectCode = [
  body("subjectCode")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Subject Code cannot be empty")
    .matches(/^[A-Z]{2,4}[-_]?\d{3,4}[A-Z]?$/)
    .withMessage("Please provide a valid subject code (e.g., CS-101)"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = validateSubjectCode;
