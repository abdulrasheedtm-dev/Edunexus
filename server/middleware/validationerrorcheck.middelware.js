const { validationResult } = require("express-validator");
const InvalidRequestError = require("../errors/invalidrequest");
const validationErrorCheck = [
  (req, res, next) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
      throw new InvalidRequestError(error.array());
    }
    next();
  },
];
module.exports = validationErrorCheck;
