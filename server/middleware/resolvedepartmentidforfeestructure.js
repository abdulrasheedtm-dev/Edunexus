const resolveDepartmentId = require("../service/feestructure.service/resolvedepartment.service");
const departmentIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { departmentName } = req.body;
  const retrievedDepartment = await resolveDepartmentId.resolveDepartmentId(
    authenticatedInstitutionId,
    departmentName,
  );
  req.resolvedDepartmentId = retrievedDepartment;
  next();
};
module.exports = departmentIdResolver;
