const academicYearCollectionTargetScope = (req, res, next) => {
  const targetInstitutionId = req.verifiedAccessToken.institutionId;
  const targetScopeContext = {
    scope: "Institution",
    institutionId: targetInstitutionId,
  };
  req.targetScopeContext = targetScopeContext;
  next();
};
module.exports = academicYearCollectionTargetScope;
