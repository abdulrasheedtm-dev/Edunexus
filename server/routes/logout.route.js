const express = require("express");
const logoutRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const logoutController = require("../controllers/logout.controller");
const {
  logoutLogoutAllIpRateLimter,
} = require("../middleware/globalauthratelimiter");
logoutRouter.post(
  "/logout",
  logoutLogoutAllIpRateLimter,
  verifyAccessToken,
  logoutController.logoutController,
);
module.exports = logoutRouter;
