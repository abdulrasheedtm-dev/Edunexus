const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Subject = require("../../models/subject");
exports.checkSubjectAvailability = async (
  subjectId,
  authenticatedInstitutionId,
) => {
  if (!subjectId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedSubjectData;
  try {
    retrievedSubjectData = await Subject.findById(subjectId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedSubjectData) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedSubjectData.institutionId.toString() !== authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  if (retrievedSubjectData.status === "active") {
    return true;
  }
  return false;
};
