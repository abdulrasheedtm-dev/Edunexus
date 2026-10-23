const express = require("express");
const authRouter = express.Router();
const authController = require("../controllers/auth.controller");
const {
  loginAccountRateLimiter,
  loginIpRateLimiter,
} = require("../middleware/globalauthratelimiter");
const indentifiervalidator = require("../middleware/identifiervalidator.middleware");
const passwordvalidator = require("../middleware/passwordvalidator.middleware");
authRouter.post(
  "/login",
  loginIpRateLimiter,
  loginAccountRateLimiter,
  indentifiervalidator,
  passwordvalidator,
  authController.login,
);
module.exports = authRouter;
