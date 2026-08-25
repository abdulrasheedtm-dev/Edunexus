const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const passwordvalidator = [
  body("password")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Password can not be empty"),
  (req, res, next) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
      return next(new InvalidRequestError(error.array()));
    }
    next();
  },
];
module.exports = passwordvalidator;
