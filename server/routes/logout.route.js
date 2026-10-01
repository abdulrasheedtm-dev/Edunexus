const express = require("express");
const logoutRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const logoutController = require("../controllers/logout.controller");
logoutRouter.post(
  "/logout",
  verifyAccessToken,
  logoutController.logoutController,
);
module.exports = logoutRouter;
