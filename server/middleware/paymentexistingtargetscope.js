const ForbiddenError = require("../errors/forbiddenerror");
const paymentExistingTargetScope = async (req, res, next) => {
  const resolvedInstitutionId = req.resolvedInstitutionId;
  const resolvedRole = req.userContext.role;
  if (resolvedRole === "owner") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: resolvedInstitutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "accountant") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: resolvedInstitutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }

  return next(new ForbiddenError());
};
module.exports = paymentExistingTargetScope;
