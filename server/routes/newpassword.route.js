const express = require("express");
const passwordRouter = express.Router();
const passwordController = require("../controllers/newpasswordcontroller.controller");
const passwordValidator = require("../middleware/newpasswordvalidator.middleware");
const passwordChangeSessionRateLimiter = require("../middleware/passwordchangeratelimitersession");
const confirmPasswordValidator = require("../middleware/confirmpasswordvaliadtor.middelware");
const passwordChnangeTokenVerification = require("../middleware/passwordchangetokenverifier.middleware");
const passwordSessionValidator = require("../middleware/passwordsessionvalidator.middleware");
const validatorErrorCheck = require("../middleware/validationerrorcheck.middelware");
const getAuthenticatedUserContextForPasswordChange = require("../middleware/getauthenticatedusercontextforpasswordchange");
const {
  changePasswordIpRateLimiter,
  changepasswordSessionLimiter,
} = require("../middleware/globalauthratelimiter");
passwordRouter.post(
  "/change-password",
  changePasswordIpRateLimiter,
  passwordChnangeTokenVerification,
  passwordSessionValidator,
  getAuthenticatedUserContextForPasswordChange,
  passwordChangeSessionRateLimiter,
  changepasswordSessionLimiter,
  passwordValidator,
  confirmPasswordValidator,
  validatorErrorCheck,
  passwordController.newPassword,
);
module.exports = passwordRouter;
