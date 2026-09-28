const { body } = require("express-validator");
const newPasswordValidator = [
  body("newPassword")
    .isString()
    .isLength({ min: 8 })
    .withMessage("Password should be 8 characters long")
    .matches(/[A-Z]/)
    .withMessage("Password should contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password should contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password should contain at least one number")
    .matches(/[!@&]/)
    .withMessage("Password should contain one special character."),
];
module.exports = newPasswordValidator;
