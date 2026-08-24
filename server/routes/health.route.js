const express = require("express");
const healthrouter = express.Router();
const healthCheckController = require("../controllers/health.controller");
healthrouter.get("/health", healthCheckController.healthCheck);
module.exports = healthrouter;
