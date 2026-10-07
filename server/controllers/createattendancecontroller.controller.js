const attendanceService = require("../service/attendance.service/attendacehandler");
exports.createAttendanceController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.userContext.userId;
  const targetStudentId = req.resolvedStudentId;
  const resolvedClassId = req.resolvedClassId;
  const resolvedSubjectId = req.resolvedSubjectId;
  const resolvedAcademicYearId = req.resolvedAcademicYearId;
  const { attendanceDate, status } = req.body;
  const data = {
    classId: resolvedClassId,
    subjectId: resolvedSubjectId,
    academicYearId: resolvedAcademicYearId,
    attendanceDate: attendanceDate,
    status: status,
  };
  await attendanceService.createAttendance(
    authenticatedInstitutionId,
    targetStudentId,
    data,
    authenticatedUserId,
  );
  return res.sendStatus(201);
};
