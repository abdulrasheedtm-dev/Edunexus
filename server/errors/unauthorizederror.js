const customerror = require("./customerror");
class Unauthorized extends customerror {
  constructor(validationerror = [], message = "Unauthorized Operation Error") {
    super(message, 401);
    this.validationerror = validationerror;
  }
}
module.exports = Unauthorized;
