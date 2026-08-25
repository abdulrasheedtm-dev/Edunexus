const customerror = require("../errors/customerror");
class InvalidCredentialError extends customerror {
  constructor(validationerror = [], message = "Invalid Credentials") {
    super(message, 401);
    this.error = validationerror;
  }
}
module.exports = InvalidCredentialError;
