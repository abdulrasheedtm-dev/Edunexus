const departmentAcademicYearResolver = require("../service/class.service/resolvedepartmentacademicyear.service");
const resolveDepartmentAndAcademicYear = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { academicYear, departmentName } = req.body;
  const retrievedData =
    await departmentAcademicYearResolver.resolveDepartmentAndAcademicYear(
      authenticatedInstitutionId,
      academicYear,
      departmentName,
    );
  req.resolvedAcademicYearId = retrievedData.academicYearId;
  req.resolvedDepartmentId = retrievedData.departmentId;
  req.resolvedAcademicYearLabel = retrievedData.academicYearLabel;
  req.resolvedDepartmentName = retrievedData.departmentName;
  next();
};
module.exports = resolveDepartmentAndAcademicYear;
