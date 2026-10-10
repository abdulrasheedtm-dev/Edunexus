const ForbiddenError = require("../errors/forbiddenerror");
const existinginstitutionUpdateTargetContext = async (req, res, next) => {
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
  return next(new ForbiddenError());
};
module.exports = existinginstitutionUpdateTargetContext;
