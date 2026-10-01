const authorizationService = require("../service/authorization.service");
const extractAuthenticatedScopeContext = async (req, res, next) => {
  const { userId, institutionId, role } = req.verifiedAccessToken;
  const authenticatedScopeContext =
    await authorizationService.scopeContextResolution(
      userId,
      institutionId,
      role,
    );
  req.authenticatedScopeContext = authenticatedScopeContext;
  next();
};
module.exports = extractAuthenticatedScopeContext;
