const express = require("express");
const onboardingRouter = express.Router();
const validateOnboardingKey = require("../middleware/validateonboardingkey");
const validateOnboardingCredentials = require("../middleware/validateonboardingcreationvalidator");
const onboardingController = require("../controllers/onboarding.controller");
onboardingRouter.post(
  "/onboarding",
  validateOnboardingKey,
  validateOnboardingCredentials,
  onboardingController.onboardingController,
);
module.exports = onboardingRouter;
