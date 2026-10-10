const departmentSubjectHandler = require("../service/departmentsubject.service/departmentsubjecthandler");
exports.changeDepartmentSubjectStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedDepartmentSubjectId = req.resolvedDepartmentSubjectId;
  const { status } = req.body;
  const data = {
    departmentSubjectId: resolvedDepartmentSubjectId,
    status: status,
  };
  await departmentSubjectHandler.changeDepartmentSubjectStatus(
    data,
    authenticatedInstitutionId,
  );
  return res.sendStatus(200);
};
