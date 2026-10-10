const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const ALLOWEDFEETYPES = ["tuition", "admission", "exam", "other"];
const feeStructureCreationValidator = [
  body("feeType")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Fee type cannot be empty")
    .isIn(ALLOWEDFEETYPES)
    .withMessage(
      "Invalid fee type provided. Valid fee types are [tuition, admission, exam, other]",
    ),
  body("amount")
    .isFloat({ gt: 0, allow_inf_nan: false })
    .withMessage("Amount must be greater than 0 and must be a finite number"),
  body("dueDate")
    .notEmpty()
    .withMessage("dueDate cannot be empty.")
    .bail()
    .isISO8601()
    .withMessage("Please enter a valid due date ")
    .toDate(),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new InvalidRequestError(errors.array()));
    }
    next();
  },
];
module.exports = feeStructureCreationValidator;
