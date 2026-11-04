const rateLimiterFactory = require("../middlewarefactory/ratelimeterfactory");
const { redisclient } = require("../config/redisconfig");
const FIFTEEN_MINUTES = 15 * 60;
const loginAccountRateLimiter = rateLimiterFactory(redisclient, {
  name: "login:account",
  keyFn: (req) => {
    const email = (req.body?.email || "").toLowerCase().trim();
    return email ? `${req.ip}:${email}` : null;
  },
  max: 5,
  window: FIFTEEN_MINUTES,
  countFailedOnly: true,
  message:
    "Too many failed login attempts for this account on your network. Please try again in 15 minutes",
});
const loginIpRateLimiter = rateLimiterFactory(redisclient, {
  name: "login:ip",
  keyFn: (req) => req.ip,
  max: 50,
  window: FIFTEEN_MINUTES,
  countFailedOnly: false,
  message:
    "High volume of login attempts detected from this network. Please wait 15 minutes.",
});
const refreshIpRateLimiter = rateLimiterFactory(redisclient, {
  name: "refresh:ip",
  keyFn: (req) => req.ip,
  max: 200,
  window: FIFTEEN_MINUTES,
  message: "Too many session refresh request from this network.",
});
const refreshSessionRateLimiter = rateLimiterFactory(redisclient, {
  name: "refresh:userId",
  keyFn: (req) => req.verifiedRefreshToken.userId || null,
  max: 10,
  window: FIFTEEN_MINUTES,
  message: "Too many refresh attempts for this session.",
});
const changePasswordIpRateLimiter = rateLimiterFactory(redisclient, {
  name: "chgpass:ip",
  keyFn: (req) => req.ip,
  max: 30,
  window: FIFTEEN_MINUTES,
  message: "Too many password change request from this network.",
});
const changepasswordSessionLimiter = rateLimiterFactory(redisclient, {
  name: "chgpass:userid",
  keyFn: (req) => req.userContext.userId,
  max: 5,
  window: FIFTEEN_MINUTES,
  message:
    "Password change limit for this session is reached. Please wait before trying again.",
});
const logoutLogoutAllIpRateLimter = rateLimiterFactory(redisclient, {
  name: "logout:ip",
  keyFn: (req) => req.ip,
  max: 100,
  window: FIFTEEN_MINUTES,
  message: "Too many logout requests from this network.",
});
const onboardingIpRateLimter = rateLimiterFactory(redisclient, {
  name: "onboarding:ip",
  keyFn: (req) => req.ip,
  max: 5,
  window: FIFTEEN_MINUTES,
  message: "Too many onboarding requests from this network.",
});

module.exports = {
  loginAccountRateLimiter,
  loginIpRateLimiter,
  refreshIpRateLimiter,
  refreshSessionRateLimiter,
  changePasswordIpRateLimiter,
  changepasswordSessionLimiter,
  logoutLogoutAllIpRateLimter,
  onboardingIpRateLimter,
};
