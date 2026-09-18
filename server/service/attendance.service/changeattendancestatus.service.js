const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Attendance = require("../../models/attendance");
const User = require("../../models/user.model");
const Institution = require("../../models/institution.model");
const BadRequestError = require("../../errors/badrequest");
const TeacherAssignment = require("../../models/teacherassignment");
exports.changeAttendanceStatus = async (
  authenticatedInstitutionId,
  authenticatedUserId,
  attendanceId,
  data,
) => {
  if (
    !authenticatedInstitutionId ||
    !authenticatedUserId ||
    !attendanceId ||
    !data ||
    !data.status
  ) {
    throw new InvalidRequestError();
  }
  if (
    data.status !== "present" &&
    data.status !== "absent" &&
    data.status !== "late" &&
    data.status !== "excused"
  ) {
    throw new InvalidRequestError();
  }
  let retrievedInstitution;
  try {
    retrievedInstitution = await Institution.findById(
      authenticatedInstitutionId,
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedInstitution) {
    throw new ResourceUnavailableError();
  }
  if (retrievedInstitution.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let retrievedUser;
  try {
    retrievedUser = await User.findOne({
      institutionId: authenticatedInstitutionId,
      _id: authenticatedUserId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedUser) {
    throw new ResourceUnavailableError();
  }
  let retrievedAttendance;
  try {
    retrievedAttendance = await Attendance.findOne({
      institutionId: authenticatedInstitutionId,
      _id: attendanceId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAttendance) {
    throw new ResourceUnavailableError();
  }
  let retrievedTeacherAssignment;
  try {
    retrievedTeacherAssignment = await TeacherAssignment.findOne({
      institutionId: authenticatedInstitutionId,
      classId: retrievedAttendance.classId,
      subjectId: retrievedAttendance.subjectId,
      academicYearId: retrievedAttendance.academicYearId,
      status: "active",
      teacherId: authenticatedUserId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedTeacherAssignment) {
    throw new ResourceUnavailableError();
  }
  let updatedAttendance;
  try {
    updatedAttendance = await Attendance.findOneAndUpdate(
      { institutionId: authenticatedInstitutionId, _id: attendanceId },
      {
        $set: {
          status: data.status,
        },
      },
      { new: true, runValidators: true },
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!updatedAttendance) {
    throw new ResourceUnavailableError();
  }
  return updatedAttendance;
};
