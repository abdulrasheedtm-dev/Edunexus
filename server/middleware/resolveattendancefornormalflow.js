const attendanceResolver = require("../service/attendance.service/resolveattendancefornormalflow.service");
const resolvedAttendanceContext = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { className, subjectCode, academicYear } = req.query;
  const ids = await attendanceResolver.resolvedAttendanceContext(
    authenticatedInstitutionId,
    className,
    subjectCode,
    academicYear,
  );
  req.resolvedClassId = ids.classId;
  req.resolvedSubjectId = ids.subjectId;
  req.resolvedAcademicYearId = ids.academicYearId;
  next();
};
module.exports = resolvedAttendanceContext;
