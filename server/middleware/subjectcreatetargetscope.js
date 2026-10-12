const createSubjectTargetContext = async (req, res, next) => {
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
};
module.exports = createSubjectTargetContext;
