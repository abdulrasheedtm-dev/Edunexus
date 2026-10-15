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
    secure: false,
    sameSite: "lax",
    maxAge: config.COOKIE_REFRESH_TTL,
  });
  return res.status(200).json({
    accessToken: accessToken,
    user: {
      name: user.name,
      userId: user._id,
      institutionalId: user.institutionalId,
      role: user.role,
    },
  });
};
