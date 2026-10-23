const UnauthorizedError = require("../errors/unauthorizederror");
const authService = require("../service/auth.service");
const config = require("../config/config");
const User = require("../models/user.model");
exports.refreshController = async (req, res, next) => {
  const validatedRefreshSession = req.validatedRefreshSession;
  if (!validatedRefreshSession) {
    throw new UnauthorizedError();
  }
  const newAccessRefreshToken =
    await authService.refreshAuthenticationOrchestration(
      validatedRefreshSession,
    );
  const userData = await User.findOne({
    institutionId: newAccessRefreshToken.institutionId,
    _id: newAccessRefreshToken.userId,
  }).select("name role institutionalId _id");
  if (!userData) {
    throw new UnauthorizedError();
  }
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
      name: userData.name,
      userId: userData._id.toString(),
      institutionalId: userData.institutionalId,
      role: userData.role,
    },
  });
};
