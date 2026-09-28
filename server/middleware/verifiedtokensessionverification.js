const authorizationservice = require("../service/authorization.service");
const UnauthorizedError = require("../errors/unauthorizederror");
const verifiedTokenSessionVerification = async (req, res, next) => {
  if (!req.verifiedAccessToken) {
    throw new UnauthorizedError();
  }
  const sessionVerifiedToken =
    await authorizationservice.getAuthenticatedSession(req.verifiedAccessToken);
  req.sessionVerifiedToken = sessionVerifiedToken;
  next();
};
module.exports = verifiedTokenSessionVerification;
