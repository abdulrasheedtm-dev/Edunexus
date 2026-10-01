const authService = require("../service/auth.service");
const UnauthorizedError = require("../errors/unauthorizederror");
const verifyRefreshToken = (req, res, next) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    throw new UnauthorizedError();
  }
  const verifiedRefreshToken = authService.verifyrefreshtoken(refreshToken);
  req.verifiedRefreshToken = verifiedRefreshToken;
  req.rawRefreshToken = refreshToken;
  next();
};
module.exports = verifyRefreshToken;
