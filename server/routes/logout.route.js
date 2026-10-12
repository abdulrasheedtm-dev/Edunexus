const express = require("express");
const logoutRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const logoutController = require("../controllers/logout.controller");
const logoutRateLimiter = require("../middleware/logoutratelimiter");
logoutRouter.post(
  "/logout",
  logoutRateLimiter,
  verifyAccessToken,
  logoutController.logoutController,
);
module.exports = logoutRouter;
