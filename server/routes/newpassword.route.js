const express = require("express");
const passwordRouter = express.Router();
const passwordController = require("../controllers/newpasswordcontroller.controller");
const passwordValidator = require("../middleware/newpasswordvalidator.middleware");
const passwordChangeIpRateLimiter = require("../middleware/changepasswordidratelimiter");
const passwordChangeSessionRateLimiter = require("../middleware/passwordchangeratelimitersession");
const confirmPasswordValidator = require("../middleware/confirmpasswordvaliadtor.middelware");
const passwordChnangeTokenVerification = require("../middleware/passwordchangetokenverifier.middleware");
const passwordSessionValidator = require("../middleware/passwordsessionvalidator.middleware");
const validatorErrorCheck = require("../middleware/validationerrorcheck.middelware");
passwordRouter.post(
  "/change-password",
  passwordChangeIpRateLimiter,
  passwordChnangeTokenVerification,
  passwordSessionValidator,
  passwordChangeSessionRateLimiter,
  passwordValidator,
  confirmPasswordValidator,
  validatorErrorCheck,
  passwordController.newPassword,
);
module.exports = passwordRouter;
