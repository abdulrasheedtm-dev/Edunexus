const authorizationService = require("../service/authorization.service");
const scopeAuthorization = async (req, res, next) => {
  const authenticatedScopeContext = req.authenticatedScopeContext;
  const targetScopeContext = req.targetScopeContext;
  await authorizationService.scopeAuthorization(
    authenticatedScopeContext,
    targetScopeContext,
  );
  next();
};
module.exports = scopeAuthorization;
