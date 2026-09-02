const customerror = require("../errors/customerror");
class ForbiddenError extends customerror {
  constructor(
    validationerror = [],
    message = "Access denied due to insufficient permissions.",
  ) {
    super(message, 403);
    this.validationerror = validationerror;
  }
}
module.exports = ForbiddenError;
