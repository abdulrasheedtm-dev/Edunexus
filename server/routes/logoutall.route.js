const express = require("express");
const logoutAllRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const logoutAllController = require("../controllers/logoutalldevices.controller");
logoutAllRouter.post(
  "/logout-all",
  verifyAccessToken,
  logoutAllController.logoutAllDevicesController,
);
module.exports = logoutAllRouter;
