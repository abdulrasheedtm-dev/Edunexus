const customerror = require("../errors/customerror");
class serviceUnavailableError extends customerror {
  constructor(
    validationerror = [],
    message = "EduNexus is unable to perform this operation as one of the required service is unavailable",
  ) {
    super(message, 503);
    this.validationerror = validationerror;
  }
}
module.exports = serviceUnavailableError;
