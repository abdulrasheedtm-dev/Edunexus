const UnauthorizedError = require("../errors/unauthorizederror");
const authService = require("../service/auth.service");
const config = require("../config/config");
exports.refreshController = async (req, res, next) => {
  const validatedRefreshSession = req.validatedRefreshSession;
  if (!validatedRefreshSession) {
    throw new UnauthorizedError();
  }
  const newAccessRefreshToken =
    await authService.refreshAuthenticationOrchestration(
      validatedRefreshSession,
    );
  const { accessToken, refreshToken } = newAccessRefreshToken;
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: false, //(SELFNOTE) Set to true if using HTTPS in production
    sameSite: "lax",
    maxAge: Number(config.COOKIE_REFRESH_TTL) * 24 * 60 * 60 * 1000,
  });
  return res.status(200).json({
    accessToken: accessToken,
    user: {
      userId: newAccessRefreshToken.userId,
      institutionalId: newAccessRefreshToken.institutionId,
    },
  });
};
