const attendanceIdResolver = require("../service/attendance.service/resolveattendanceid.service");
const resolveAttendanceId = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const classId = req.resolvedClassId;
  const subjectId = req.resolvedSubjectId;
  const academicYearId = req.resolvedAcademicYearId;
  const studentId = req.resolvedStudentId;
  const { attendanceDate } = req.body;
  const resolvedAttendance = await attendanceIdResolver.resolveAttendanceId(
    authenticatedInstitutionId,
    classId,
    subjectId,
    academicYearId,
    attendanceDate,
    studentId,
  );
  req.resolvedAttendanceId = resolvedAttendance.resolvedAttendanceId;
  req.resolvedInstitutionId = resolvedAttendance.resolvedInstitutionId;
  next();
};
module.exports = resolveAttendanceId;
