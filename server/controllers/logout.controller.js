const authService = require("../service/auth.service");
const config = require("../config/config");
exports.logoutController = async (req, res, next) => {
  const authenticatedSessionId = req.verifiedAccessToken.sessionId;
  await authService.revokeSession(authenticatedSessionId);
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: config.COOKIE_REFRESH_TTL,
  });
  return res.status(200).json({
    success: true,
  });
};
