const express = require("express");
const refreshRouter = express.Router();
const verifyRefreshToken = require("../middleware/verifyrefreshtoken");
const validateRefreshToken = require("../middleware/validaterefreshtoken");
const refreshController = require("../controllers/refresh.controller");
refreshRouter.post(
  "/refresh",
  verifyRefreshToken,
  validateRefreshToken,
  refreshController.refreshController,
);
module.exports = refreshRouter;
