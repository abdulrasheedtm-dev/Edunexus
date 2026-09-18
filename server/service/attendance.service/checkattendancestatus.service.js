const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Attendance = require("../../models/attendance");
exports.checkAttendanceAvailability = async (
  authenticatedInstitutionId,
  studentId,
  classId,
  subjectId,
  academicYearId,
  attendanceDate,
) => {
  if (
    !authenticatedInstitutionId ||
    !studentId ||
    !classId ||
    !subjectId ||
    !academicYearId ||
    !attendanceDate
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
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (retrievedAttendance) {
    return true;
  }
  return false;
};
