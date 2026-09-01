const customerror = require("../errors/customerror");
class ResourceUnavailableError extends customerror {
  constructor(validationerror = [], message = "Resource Not Found") {
    super(message, 404);
    this.validationerror = validationerror;
  }
}
module.exports = ResourceUnavailableError;
