const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const FeeStructure = require("../../models/feestructure");
exports.changeFeeStructureStatus = async (
  authenticatedInstitutionId,
  feeStructureId,
  data,
) => {
  if (!authenticatedInstitutionId || !feeStructureId || !data || !data.status) {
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
  if (data.status !== "active" && data.status !== "inactive") {
    throw new BadRequestError();
  }
  let updatedFeeStructure;
  try {
    updatedFeeStructure = await FeeStructure.findOneAndUpdate(
      { institutionId: authenticatedInstitutionId, _id: feeStructureId },
      {
        $set: {
          status: data.status,
        },
      },
      { new: true, runValidators: true },
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  if (!updatedFeeStructure) {
    throw new ResourceUnavailableError();
  }
  return updatedFeeStructure;
};
