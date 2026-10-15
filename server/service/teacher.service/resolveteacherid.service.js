const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Teacher = require("../../models/teacher");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.resolveTeacherId = async (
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
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedTeacher) {
    throw new ResourceUnavailableError();
  }
  return retrievedTeacher._id.toString();
};
