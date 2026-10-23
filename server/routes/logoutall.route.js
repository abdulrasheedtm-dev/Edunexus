const express = require("express");
const logoutAllRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const logoutAllController = require("../controllers/logoutalldevices.controller");
const {
  logoutLogoutAllIpRateLimter,
} = require("../middleware/globalauthratelimiter");
logoutAllRouter.post(
  "/logout-all",
  logoutLogoutAllIpRateLimter,
  verifyAccessToken,
  logoutAllController.logoutAllDevicesController,
);
module.exports = logoutAllRouter;
