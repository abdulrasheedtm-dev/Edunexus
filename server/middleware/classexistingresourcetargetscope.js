const ForbiddenError = require("../errors/forbiddenerror");
const classExistingTargetScope = require("../service/class.service/targetscoperesolver.service");
const existingClassTargetContext = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedClassId = req.resolvedClassId;
  const { institutionId, departmentId } =
    await classExistingTargetScope.resolveClassTargetScope(
      authenticatedInstitutionId,
      resolvedClassId,
    );
  const resolvedRole = req.userContext.role;
  if (resolvedRole === "owner") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: institutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "principal") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: institutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "admin") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: institutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "accountant") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: institutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "hod") {
    const targetScopeContext = {
      scope: "Department",
      institutionId: institutionId,
      departmentId: departmentId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  return next(new ForbiddenError());
};
module.exports = existingClassTargetContext;
