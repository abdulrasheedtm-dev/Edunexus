const customerror = require("../errors/customerror");
class InvalidRequestError extends customerror {
  constructor(validationerror = [], message = "Invalid Request Error") {
    super(message, 422);
    this.validationerror = validationerror;
  }
}
module.exports = InvalidRequestError;
