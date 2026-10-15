const departmentServices = require("../service/department.service/departmentservicehandler");
exports.getDepartmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { status } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const data = {
    page: page,
    status: status,
    limit: limit,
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
