const departmentServices = require("../service/department.service/departmentservicehandler");
exports.changeDepartmentStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedDepartmentId = req.resolvedDepartmentId;
  const { status } = req.body;
  const data = {
    departmentId: resolvedDepartmentId,
    status: status,
  };
  await departmentServices.changeDepartmentStatus(
    data,
    authenticatedInstitutionId,
  );
  return res.sendStatus(200);
};
