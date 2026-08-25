const { body, validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const identifiervalidator = [
  body("identifier")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Identifier can not be empty"),
  (req, res, next) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
      return next(new InvalidRequestError(error.array()));
    }
    next();
  },
];
module.exports = identifiervalidator;
