const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Attendance = require("../../models/attendance");
exports.attendanceScopeResolver = async (
  authenticatedInstitutionId,
  resolvedAttendanceId,
) => {
  if (!authenticatedInstitutionId || !resolvedAttendanceId) {
    throw new InvalidRequestError();
  }
  let retrievedAttendance;
  try {
    retrievedAttendance = await Attendance.findOne({
      institutionId: authenticatedInstitutionId,
      _id: resolvedAttendanceId,
    }).select("institutionId classId subjectId academicYearId studentId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAttendance) {
    throw new ResourceUnavailableError();
  }
  const resolvedScope = {
    institutionId: retrievedAttendance.institutionId.toString(),
    classId: retrievedAttendance.classId.toString(),
    subjectId: retrievedAttendance.subjectId.toString(),
    academicYearId: retrievedAttendance.academicYearId.toString(),
    studentId: retrievedAttendance.studentId.toString(),
  };
  return resolvedScope;
};
