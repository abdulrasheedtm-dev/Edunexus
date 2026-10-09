const departmentServices = require("../service/department.service/departmentservicehandler");
exports.createDepartmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { departmentCode, name } = req.body;
  const data = {
    departmentCode: departmentCode,
    name: name,
  };
  await departmentServices.createDepartment(data, authenticatedInstitutionId);
  return res.sendStatus(201);
};
