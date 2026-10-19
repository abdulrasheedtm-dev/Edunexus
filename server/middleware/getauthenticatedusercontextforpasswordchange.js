const authorizationservice = require("../service/authorization.service");
const UnauthorizedError = require("../errors/unauthorizederror");
const getAuthenticatedUserContext = async (req, res, next) => {
  if (!req.verifiedSession) {
    throw new UnauthorizedError();
  }
  const userId = req.verifiedSession.userId;
  const authVersion = req.verifiedSession.authVersion;
  const userContext = await authorizationservice.getTrusteduserContext(
    userId,
    authVersion,
  );

  req.userContext = userContext;
  next();
};
module.exports = getAuthenticatedUserContext;
