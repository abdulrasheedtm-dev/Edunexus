const resolveDepartmentId = require("../service/departmentsubject.service/resolvedepartmentid.service");
const departmentIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { departmentCode } = req.query;
  const retrievedDepartment = await resolveDepartmentId.resolveDepartment(
    authenticatedInstitutionId,
    departmentCode,
  );
  req.resolvedDepartmentId = retrievedDepartment;
  next();
};
module.exports = departmentIdResolver;
