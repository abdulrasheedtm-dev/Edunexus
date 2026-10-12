const resolveClassId = require("../service/studentenrollment.service/resolveclassid.service");
const classIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const departmentId = req.resolvedDepartmentId;
  const { className } = req.body;
  const retrievedClass = await resolveClassId.resolveClassId(
    authenticatedInstitutionId,
    className,
    academicYearId,
    departmentId,
  );
  req.resolvedClassId = retrievedClass;
  next();
};
module.exports = classIdResolver;
