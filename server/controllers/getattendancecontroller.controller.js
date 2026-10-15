const attendanceService = require("../service/attendance.service/attendacehandler");
exports.getAttendanceController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.userContext.userId;
  const resolvedClassId = req.resolvedClassId;
  const resolvedSubjectId = req.resolvedSubjectId;
  const resolvedAcademicYearId = req.resolvedAcademicYearId;
  const { attendanceDate } = req.query;
  const response = await attendanceService.getAttendance(
    authenticatedInstitutionId,
    authenticatedUserId,
    resolvedClassId,
    resolvedSubjectId,
    resolvedAcademicYearId,
    attendanceDate,
  );
  return res.status(200).json({
    success: true,
    response: response,
  });
};
