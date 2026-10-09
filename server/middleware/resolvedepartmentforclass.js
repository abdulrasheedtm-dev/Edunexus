const departmentResolver = require("../service/class.service/resolvedepartment.service");
const resolveDepartment = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { departmentName } = req.body;
  const retrievedData = await departmentResolver.resolveDepartment(
    authenticatedInstitutionId,
    departmentName,
  );
  req.resolvedDepartmentId = retrievedData.departmentId;
  next();
};
module.exports = resolveDepartment;
