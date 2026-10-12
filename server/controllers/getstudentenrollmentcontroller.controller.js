const studentEnrollmentServices = require("../service/studentenrollment.service/studentenrollmenthandler");
exports.getStudentEnrollmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const studentId = req.resolvedStudentId;
  const retrievedStudentEnrollment =
    await studentEnrollmentServices.getStudentEnrollment(
      studentId,
      authenticatedInstitutionId,
    );
  return res.status(200).json({
    success: true,
    data: retrievedStudentEnrollment,
  });
};
