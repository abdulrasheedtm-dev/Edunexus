const attendanceService = require("../service/attendance.service/attendacehandler");
exports.changeAttendanceStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.userContext.userId;
  const resolvedAttendanceId = req.resolvedAttendanceId;
  const { status } = req.body;
  const data = { status: status };
  await attendanceService.changeAttendanceStatus(
    authenticatedInstitutionId,
    authenticatedUserId,
    resolvedAttendanceId,
    data,
  );
  return res.sendStatus(204);
};
