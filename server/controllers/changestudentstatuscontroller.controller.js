const studentServices = require("../service/student.service/studentservicehandler");
exports.changeStudentStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const studentId = req.resolvedStudentId;
  const { status } = req.body;
  const data = {
    studentId: studentId,
    status: status,
  };
  await studentServices.changeStudentStatus(data, authenticatedInstitutionId);
  return res.sendStatus(200);
};
