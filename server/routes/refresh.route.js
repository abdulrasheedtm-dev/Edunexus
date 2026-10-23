const express = require("express");
const refreshRouter = express.Router();
const verifyRefreshToken = require("../middleware/verifyrefreshtoken");
const validateRefreshToken = require("../middleware/validaterefreshtoken");
const refreshController = require("../controllers/refresh.controller");
const {
  refreshIpRateLimiter,
  refreshSessionRateLimiter,
} = require("../middleware/globalauthratelimiter");
refreshRouter.post(
  "/refresh",
  refreshIpRateLimiter,
  verifyRefreshToken,
  refreshSessionRateLimiter,
  validateRefreshToken,
  refreshController.refreshController,
);
module.exports = refreshRouter;
