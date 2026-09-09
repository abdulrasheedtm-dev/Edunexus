const authService = require("../service/auth.service");
const UnauthorizedError = require("../errors/unauthorizederror");
const validateRefreshToken = async (req, res, next) => {
  let verifiedRefreshToken = req.verifiedRefreshToken;
  let rawRefreshToken = req.rawRefreshToken;
  if (!verifiedRefreshToken || !rawRefreshToken) {
    throw new UnauthorizedError();
  }
  let validatedRefreshSession = await authService.validateRefreshSession(
    verifiedRefreshToken,
    rawRefreshToken,
  );
  req.validatedRefreshSession = validatedRefreshSession;
  next();
};
module.exports = validateRefreshToken;
