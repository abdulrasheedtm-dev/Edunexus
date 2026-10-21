const config = require("../config/config");
const crypto = require("node:crypto");
const InvalidRequestError = require("../errors/invalidrequest");
const ValidateOnboardingKey = (req, res, next) => {
  const providedKey = req.headers["x-edunexus-onboarding-key"];
  const expectedKey = config.EDUNEXUS_ONBOARDING_SECRET;
  if (typeof providedKey !== "string" || providedKey.trim() === "") {
    throw new InvalidRequestError();
  }
  const providedBuffer = Buffer.from(providedKey);
  const expectedBuffer = Buffer.from(expectedKey);
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    throw new InvalidRequestError();
  }
  req.verifiedKey = providedKey;
  next();
};
module.exports = ValidateOnboardingKey;
