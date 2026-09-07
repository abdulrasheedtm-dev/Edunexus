const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Class = require("../../models/class");
exports.checkClassAvailability = async (
  classId,
  authenticatedInstitutionId,
) => {
  if (!classId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedClass;
  try {
    retrievedClass = await Class.findById(classId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedClass) {
    throw new ResourceUnavailableError();
  }
  if (retrievedClass.institutionId.toString() !== authenticatedInstitutionId) {
    throw new ResourceUnavailableError();
  }
  if (retrievedClass.status === "active") {
    return true;
  }
  return false;
};
