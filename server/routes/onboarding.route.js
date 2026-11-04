const express = require("express");
const onboardingRouter = express.Router();
const validateOnboardingKey = require("../middleware/validateonboardingkey");
const validateOnboardingCredentials = require("../middleware/validateonboardingcreationvalidator");
const onboardingController = require("../controllers/onboarding.controller");
const {
  onboardingIpRateLimter,
} = require("../middleware/globalauthratelimiter");
onboardingRouter.post(
  "/onboarding",
  onboardingIpRateLimter,
  validateOnboardingKey,
  validateOnboardingCredentials,
  onboardingController.onboardingController,
);
module.exports = onboardingRouter;
