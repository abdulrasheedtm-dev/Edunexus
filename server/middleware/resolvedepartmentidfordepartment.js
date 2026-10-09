const resolveDepartmentId = require("../service/department.service/resolvedepartmentid.service");
const departmentIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { departmentCode } = req.body;
  const retrievedDepartment = await resolveDepartmentId.resolveDepartmentId(
    authenticatedInstitutionId,
    departmentCode,
  );
  req.resolvedDepartmentId = retrievedDepartment.departmentId;
  req.resolvedInstitutionId = retrievedDepartment.institutionId;
  next();
};
module.exports = departmentIdResolver;
