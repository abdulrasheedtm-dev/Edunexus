const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const TeacherAssignment = require("../../models/teacherassignment");
exports.checkTeacherAssignmentAvailability = async (
  data,
  authenticatedInstitutionId,
) => {
  if (
    !data ||
    !authenticatedInstitutionId ||
    !data.teacherId ||
    !data.classId ||
    !data.subjectId ||
    !data.academicYearId
  ) {
    throw new InvalidRequestError();
  }
  let retrievedTeacherAssignment;
  try {
    retrievedTeacherAssignment = await TeacherAssignment.findOne({
      institutionId: authenticatedInstitutionId,
      teacherId: data.teacherId,
      classId: data.classId,
      subjectId: data.subjectId,
      academicYearId: data.academicYearId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedTeacherAssignment) {
    return false;
  }
  return true;
};
