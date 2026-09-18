const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Teacher = require("../../models/teacher");
exports.getTeacher = async (
  authenticatedInstitutionId,
  authenticatedUserId,
) => {
  if (!authenticatedInstitutionId || !authenticatedUserId) {
    throw new InvalidRequestError();
  }
  let retrievedTeacher;
  try {
    retrievedTeacher = await Teacher.findOne({
      institutionId: authenticatedInstitutionId,
      userId: authenticatedUserId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedTeacher) {
    throw new ResourceUnavailableError();
  }
  return retrievedTeacher;
};
