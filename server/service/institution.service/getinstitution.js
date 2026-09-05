const Institution = require("../../models/institution.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.getInstitution = async (institutionId) => {
  if (!institutionId) {
    throw new InvalidRequestError();
  }
  let retrievedData;
  try {
    retrievedData = await Institution.findById(institutionId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedData) {
    throw new ResourceUnavailableError();
  }
  return retrievedData;
};
