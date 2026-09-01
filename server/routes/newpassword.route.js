const express = require("express");
const passwordRouter = express.Router();
const passwordController = require("../controllers/newpasswordcontroller.controller");
const passwordValidator = require("../middleware/newpasswordvalidator.middleware");
const confirmPasswordValidator = require("../middleware/confirmpasswordvaliadtor.middelware");
const passwordChnangeTokenVerification = require("../middleware/passwordchangetokenverifier.middleware");
const passwordSessionValidator = require("../middleware/passwordsessionvalidator.middleware");
const validatorErrorCheck = require("../middleware/validationerrorcheck.middelware");
passwordRouter.post(
  "/change-password",
  passwordChnangeTokenVerification,
  passwordSessionValidator,
  passwordValidator,
  confirmPasswordValidator,
  validatorErrorCheck,
  passwordController.newPassword,
);
module.exports = passwordRouter;
