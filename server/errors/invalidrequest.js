const customerror = require("../errors/customerror");
class InvalidRequestError extends customerror {
  constructor(validationerror = [], message = "The request is invalid") {
    super(message, 400);
    this.error = validationerror;
  }
}
module.exports = InvalidRequestError;
