const express = require("express");
const refreshRouter = express.Router();
const verifyRefreshToken = require("../middleware/verifyrefreshtoken");
const validateRefreshToken = require("../middleware/validaterefreshtoken");
const refreshController = require("../controllers/refresh.controller");
const refreshRateLimiter = require("../middleware/refreshratelimiter");
refreshRouter.post(
  "/refresh",
  refreshRateLimiter,
  verifyRefreshToken,
  validateRefreshToken,
  refreshController.refreshController,
);
module.exports = refreshRouter;
