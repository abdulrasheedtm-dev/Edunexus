const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const FeeStructure = require("../../models/feestructure");
exports.getFeeStructure = async (
  authenticatedInstitutionId,
  feeStructureId,
) => {
  if (!authenticatedInstitutionId || !feeStructureId) {
    throw new InvalidRequestError();
  }
  let retrievedInstitution;
  try {
    retrievedInstitution = await Institution.findById(
      authenticatedInstitutionId,
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedInstitution) {
    throw new ResourceUnavailableError();
  }
  if (retrievedInstitution.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let retrievedFeeStructure;
  try {
    retrievedFeeStructure = await FeeStructure.findOne({
      institutionId: authenticatedInstitutionId,
      _id: feeStructureId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedFeeStructure) {
    throw new ResourceUnavailableError();
  }
  return retrievedFeeStructure;
};
