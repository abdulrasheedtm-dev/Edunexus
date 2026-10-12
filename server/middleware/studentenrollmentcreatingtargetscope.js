const ForbiddenError = require("../errors/forbiddenerror");
const studentEnrollmentCreatingTargetScope = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedRole = req.userContext.role;
  if (resolvedRole === "owner") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: authenticatedInstitutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "admin") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: authenticatedInstitutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  return next(new ForbiddenError());
};
module.exports = studentEnrollmentCreatingTargetScope;
