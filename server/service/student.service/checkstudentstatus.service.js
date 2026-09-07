const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Student = require("../../models/student");
exports.checkStudentAvailability = async (
  studentId,
  authenticatedInstitutionId,
) => {
  if (!studentId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedStudent;
  try {
    retrievedStudent = await Student.findById(studentId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudent) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedStudent.institutionId.toString() !== authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  if (retrievedStudent.status === "active") {
    return true;
  }
  return false;
};
