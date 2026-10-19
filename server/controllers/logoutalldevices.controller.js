const authService = require("../service/auth.service");
const config = require("../config/config");
const { disconnectUserSocket } = require("../service/socketHandler.service");
exports.logoutAllDevicesController = async (req, res, next) => {
  const authenticatedUserId = req.verifiedAccessToken.userId;
  await authService.logoutAllDevices(authenticatedUserId);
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
