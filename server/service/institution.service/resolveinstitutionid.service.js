const Institution = require("../../models/institution.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.resolveInstitutionId = async (
  authenticatedInstitutionId,
  institutionCode,
  name,
) => {
  if (!institutionCode || !name || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedInstitution;
  try {
    retrievedInstitution = await Institution.findOne({
      _id: authenticatedInstitutionId,
      institutionCode: institutionCode,
      name: name,
    }).select("_id");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedInstitution) {
    throw new ResourceUnavailableError();
  }
  return retrievedInstitution._id.toString();
};
