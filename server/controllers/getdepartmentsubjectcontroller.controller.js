const departmentSubjectHandler = require("../service/departmentsubject.service/departmentsubjecthandler");
exports.getDepartmentSubjectHandler = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedDepartmentId = req.resolvedDepartmentId;
  const response = await departmentSubjectHandler.getDepartmentSubject(
    resolvedDepartmentId,
    authenticatedInstitutionId,
  );
  return res.status(200).json({
    success: true,
    data: response,
  });
};
