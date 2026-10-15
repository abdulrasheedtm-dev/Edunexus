const authorizationService = require("../service/authorization.service");
const extractAuthenticatedScopeContext = async (req, res, next) => {
  const { userId, institutionId } = req.verifiedAccessToken;
  const role = req.userContext?.role;
  const authenticatedScopeContext =
    await authorizationService.scopeContextResolution(
      String(userId),
      String(institutionId),
      role,
    );
  req.authenticatedScopeContext = authenticatedScopeContext;
  next();
};
module.exports = extractAuthenticatedScopeContext;
