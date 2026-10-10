const departmentSubjectHandler = require("../service/departmentsubject.service/departmentsubjecthandler");
exports.createDepartmentSubjectHandler = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedDepartmentId = req.resolvedDepartmentId;
  const resolvedSubjectId = req.resolvedSubjectId;
  const data = {
    departmentId: resolvedDepartmentId,
    subjectId: resolvedSubjectId,
  };
  await departmentSubjectHandler.createDepartmentSubject(
    data,
    authenticatedInstitutionId,
  );
  return res.sendStatus(201);
};
