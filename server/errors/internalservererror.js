const customerror = require("../errors/customerror");
class InternalServerError extends customerror {
  constructor(message = "Internal Server Error") {
    super(message, 500);
  }
}
module.exports = InternalServerError;
