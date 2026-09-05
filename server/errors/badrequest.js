const customerror = require("../errors/customerror");
class BadRequestError extends customerror {
  constructor(
    validationerror = [],
    message = "Validation failed for one or more fields",
  ) {
    super(message, 400);
    this.error = validationerror;
  }
}
module.exports = BadRequestError;
