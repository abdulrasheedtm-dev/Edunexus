const customerror = require("../errors/customerror");
class SessionRollbackError extends customerror {
  constructor(validationerror = [], message = "Session Rollback Error") {
    super(message, 500);
    this.validationerror = validationerror;
  }
}
module.exports = SessionRollbackError;
