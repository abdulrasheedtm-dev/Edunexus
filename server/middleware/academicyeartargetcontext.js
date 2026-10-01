const academicYearTargetScope = (req, res, next) => {
  const targetInstitutionId = req.resolvedInstitutionId;
  const targetScopeContext = {
    scope: "Institution",
    institutionId: targetInstitutionId,
  };
  req.targetScopeContext = targetScopeContext;
  next();
};
module.exports = academicYearTargetScope;
