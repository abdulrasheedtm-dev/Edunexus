const authorizationservice = require("../service/authorization.service");
const UnauthorizedError = require("../errors/unauthorizederror");
const getAuthenticatedUserContext = async (req, res, next) => {
  if (!req.sessionVerifiedToken) {
    throw new UnauthorizedError();
  }
  const userId = req.sessionVerifiedToken.userId;
  const authVersion = req.sessionVerifiedToken.authVersion;
  const userContext = await authorizationservice.getTrusteduserContext(
    userId,
    authVersion,
  );
  req.userContext = userContext;
  next();
};
module.exports = getAuthenticatedUserContext;
