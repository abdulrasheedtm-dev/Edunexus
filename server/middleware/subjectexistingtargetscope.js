const existingSubjectTargetContext = async (req, res, next) => {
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
};
module.exports = existingSubjectTargetContext;
