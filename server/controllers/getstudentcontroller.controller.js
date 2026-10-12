const studentServices = require("../service/student.service/studentservicehandler");
exports.getStudentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { page, limit, status } = req.body;
  const data = {
    page: Number(page),
    limit: Number(limit),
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
