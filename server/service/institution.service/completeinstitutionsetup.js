const Institution = require("../../models/institution.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.completeInstitutionSetup = async (institutionId) => {
  if (!institutionId) {
    throw new InvalidRequestError();
  }
  let completeSetup;
  try {
    completeSetup = await Institution.findByIdAndUpdate(
      institutionId,
      {
        $set: {
          setupCompleted: true,
        },
      },
      {
        new: true,
        runValidators: true,
      },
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
  if (!completeSetup) {
    throw new ResourceUnavailableError();
  }
  return completeSetup;
};
