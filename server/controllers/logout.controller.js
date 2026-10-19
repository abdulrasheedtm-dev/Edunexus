const authService = require("../service/auth.service");
const { disconnectUserSocket } = require("../service/socketHandler.service");
const config = require("../config/config");
exports.logoutController = async (req, res, next) => {
  const authenticatedSessionId = req.verifiedAccessToken.sessionId;
  const authenticatedUserId = req.verifiedAccessToken.userId;
  await authService.revokeSession(authenticatedSessionId);
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: config.COOKIE_REFRESH_TTL,
  });
  await disconnectUserSocket(authenticatedUserId);
  return res.status(200).json({
    success: true,
  });
};
