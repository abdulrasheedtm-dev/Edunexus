const express = require("express");
const logoutAllRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const logoutAllController = require("../controllers/logoutalldevices.controller");
const logoutAllRateLimiter = require("../middleware/logoutallratelimiter");
logoutAllRouter.post(
  "/logout-all",
  logoutAllRateLimiter,
  verifyAccessToken,
  logoutAllController.logoutAllDevicesController,
);
module.exports = logoutAllRouter;
