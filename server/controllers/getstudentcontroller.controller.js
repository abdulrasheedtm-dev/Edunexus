const studentServices = require("../service/student.service/studentservicehandler");
exports.getStudentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { status } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const data = {
    page: page,
    limit: limit,
    status: status,
  };
  const retrievedStudents = await studentServices.getStudent(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    data: retrievedStudents.data,
    pagination: retrievedStudents.pagination,
  });
};
