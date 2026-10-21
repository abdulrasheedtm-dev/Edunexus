const resolveStudentEnrollmentId = require("../service/studentenrollment.service/resolvestudentenrollmentid.service");
const studentEnrollmentIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const studentId = req.resolvedStudentId;
  const { currentStatus } = req.body;
  const retrievedStudentEnrollment =
    await resolveStudentEnrollmentId.resolveStudentEnrollmentId(
      authenticatedInstitutionId,
      studentId,
      academicYearId,
      currentStatus,
    );
  req.resolvedStudentEnrollmentId =
    retrievedStudentEnrollment.studentEnrollmentId;
  req.resolvedInstitutionId = retrievedStudentEnrollment.institutionId;
  next();
};
module.exports = studentEnrollmentIdResolver;
