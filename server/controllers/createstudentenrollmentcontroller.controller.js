const studentEnrollmentServices = require("../service/studentenrollment.service/studentenrollmenthandler");
exports.createStudentEnrollmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const studentId = req.resolvedStudentId;
  const classId = req.resolvedClassId;
  const academicYearId = req.resolvedAcademicYearId;
  const data = {
    studentId: studentId,
    classId: classId,
    academicYearId: academicYearId,
  };
  await studentEnrollmentServices.createStudentEnrollment(
    data,
    authenticatedInstitutionId,
  );
  return res.sendStatus(201);
};
