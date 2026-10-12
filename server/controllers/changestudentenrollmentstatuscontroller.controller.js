const studentEnrollmentServices = require("../service/studentenrollment.service/studentenrollmenthandler");
exports.changeStudentEnrollmentStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const studentEnrollmentId = req.resolvedStudentEnrollmentId;
  const { status } = req.query;
  const data = {
    enrollmentId: studentEnrollmentId,
    status: status,
  };
  await studentEnrollmentServices.changeStudentEnrollmentStatus(
    data,
    authenticatedInstitutionId,
  );
  return res.sendStatus(200);
};
