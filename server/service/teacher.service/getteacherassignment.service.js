const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const TeacherAssignment = require("../../models/teacherassignment");
exports.getTeacherAssignment = async (
  teacherAssignmentId,
  authenticatedInstitutionId,
) => {
  if (!teacherAssignmentId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedTeacherAssignment;
  try {
    retrievedTeacherAssignment =
      await TeacherAssignment.findById(teacherAssignmentId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedTeacherAssignment) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedTeacherAssignment.institutionId.toString() !==
    authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  return retrievedTeacherAssignment;
};
