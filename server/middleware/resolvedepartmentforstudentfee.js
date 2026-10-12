const resolveDepartmentId = require("../service/studentfee.service/resolvedepartmentid.service");
const departmentIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { departmentCode } = req.body;
  const retrievedDepartment = await resolveDepartmentId.resolveDepartmentId(
    authenticatedInstitutionId,
    departmentCode,
  );
  req.resolvedDepartmentId = retrievedDepartment;
  next();
};
module.exports = departmentIdResolver;
