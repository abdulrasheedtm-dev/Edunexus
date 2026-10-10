const departmentServices = require("../service/department.service/departmentservicehandler");
exports.getDepartmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { page, limit, status } = req.query;
  const data = {
    page: Number(page),
    status: status,
    limit: Number(limit),
  };
  const retrievedDepartments = await departmentServices.getDepartment(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    data: retrievedDepartments.data,
    pagination: retrievedDepartments.pagination,
  });
};
