const { body } = require("express-validator");
const confirmPasswordValidator = [
  body("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error("Password do not match");
    }
    return true;
  }),
];
module.exports = confirmPasswordValidator;
