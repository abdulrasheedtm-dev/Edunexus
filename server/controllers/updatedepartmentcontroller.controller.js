const departmentServices = require("../service/department.service/departmentservicehandler");
exports.updateDepartmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedDepartmentId = req.resolvedDepartmentId;
  const { name } = req.body;
  const data = {
    departmentId: resolvedDepartmentId,
    name: name,
  };
  await departmentServices.updateDepartment(data, authenticatedInstitutionId);
  return res.sendStatus(200);
};
