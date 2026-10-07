const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Attendance = require("../../models/attendance");
exports.resolveAttendanceId = async (
  authenticatedInstitutionId,
  classId,
  subjectId,
  academicYearId,
  attendanceDate,
  studentId,
) => {
  if (
    !authenticatedInstitutionId ||
    !classId ||
    !subjectId ||
    !academicYearId ||
    !attendanceDate ||
    !studentId
  ) {
    throw new InvalidRequestError();
  }
  let retrievedAttendance;
  try {
    retrievedAttendance = await Attendance.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: studentId,
      classId: classId,
      subjectId: subjectId,
      academicYearId: academicYearId,
      attendanceDate: attendanceDate,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAttendance) {
    throw new ResourceUnavailableError();
  }
  const returnData = {
    resolvedAttendanceId: retrievedAttendance._id.toString(),
    resolvedInstitutionId: retrievedAttendance.institutionId.toString(),
  };
  return returnData;
};
