const config = require("../config/config");
const InvalidRequestError = require("../errors/invalidrequest");
const ValidateOnboardingKey = (req, res, next) => {
  const key = req.headers["x-edunexus-onboarding-key"];
  if (!key || key !== config.EDUNEXUS_ONBOARDING_SECRET) {
    throw new InvalidRequestError();
  }
  req.verifiedKey = key;
  next();
};
module.exports = ValidateOnboardingKey;
