const customerror = require("../errors/customerror");
class serviceUnavailableError extends customerror {
  constructor(
    validationerror = [],
    message = "EduNexus is temporarily unable to fulfill the request because a required service is unavailable",
  ) {
    super(message, 503);
    this.validationerror = validationerror;
  }
}
module.exports = serviceUnavailableError;
