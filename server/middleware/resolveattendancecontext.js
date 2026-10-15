const attendanceResolver = require("../service/attendance.service/attendanceresolver.service");
const resolvedAttendanceContext = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { className, subjectCode, academicYear, studentId } = req.query;
  const ids = await attendanceResolver.resolvedAttendanceContext(
    authenticatedInstitutionId,
    className,
    subjectCode,
    academicYear,
    studentId,
  );
  req.resolvedClassId = ids.classId;
  req.resolvedSubjectId = ids.subjectId;
  req.resolvedAcademicYearId = ids.academicYearId;
  req.resolvedStudentId = ids.studentId;
  next();
};
module.exports = resolvedAttendanceContext;
