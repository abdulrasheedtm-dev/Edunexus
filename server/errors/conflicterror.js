const customerror = require("../errors/customerror");
class ConflictError extends customerror {
  constructor(message = "A data with this information already exists") {
    super(message, 409);
  }
}
module.exports = ConflictError;
