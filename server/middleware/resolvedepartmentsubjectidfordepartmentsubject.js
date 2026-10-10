const resolveDepartmentSubjectId = require("../service/departmentsubject.service/resolvedepartmentsubjectid.service");
const departmentSubjectIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedDepartmentId = req.resolvedDepartmentId;
  const resolvedSubjectId = req.resolvedSubjectId;
  const retrievedDepartmentSubject =
    await resolveDepartmentSubjectId.resolveDepartmentSubjectId(
      authenticatedInstitutionId,
      resolvedDepartmentId,
      resolvedSubjectId,
    );
  req.resolvedInstitutionId = retrievedDepartmentSubject.institutionId;
  req.resolvedDepartmentSubjectId =
    retrievedDepartmentSubject.departmentSubjectId;
  next();
};
module.exports = departmentSubjectIdResolver;
