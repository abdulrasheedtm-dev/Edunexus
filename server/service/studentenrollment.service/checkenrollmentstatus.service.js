const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const StudentEnrollment = require("../../models/studentenrollment");
exports.checkStudentEnrollmentAvailability = async (
  enrollmentId,
  authenticatedInstitutionId,
) => {
  if (!enrollmentId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedEnrollment;
  try {
    retrievedEnrollment = await StudentEnrollment.findById(enrollmentId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedEnrollment) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedEnrollment.institutionId.toString() !== authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  if (retrievedEnrollment.status === "active") {
    return true;
  }
  return false;
};
