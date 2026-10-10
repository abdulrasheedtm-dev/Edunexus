const resolveDepartmentId = require("../service/hod.service/resolvedepartmentid.service");
const departmentIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { name, departmentCode } = req.body;
  const retrievedDepartment = await resolveDepartmentId.resolveDepartment(
    authenticatedInstitutionId,
    departmentCode,
    name,
  );
  req.resolvedDepartmentId = retrievedDepartment.departmentId;
  req.resolvedInstitutionId = retrievedDepartment.institutionId;
  next();
};
module.exports = departmentIdResolver;
