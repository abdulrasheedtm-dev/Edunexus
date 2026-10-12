const express = require("express");
const authRouter = express.Router();
const authController = require("../controllers/auth.controller");
const loginRateLimiter = require("../middleware/loginratelimiter");
const indentifiervalidator = require("../middleware/identifiervalidator.middleware");
const passwordvalidator = require("../middleware/passwordvalidator.middleware");
authRouter.post(
  "/login",
  loginRateLimiter,
  indentifiervalidator,
  passwordvalidator,
  authController.login,
);
module.exports = authRouter;
