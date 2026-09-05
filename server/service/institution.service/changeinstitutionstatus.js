const Institution = require("../../models/institution.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.changeInstitutionStatus = async (data) => {
  if (!data) {
    throw new InvalidRequestError();
  }
  let updatedState;
  if (data.status === "active" || data.status === "inactive") {
    if (!data._id) {
      throw new InvalidRequestError();
    }
    try {
      updatedState = await Institution.findByIdAndUpdate(
        data._id,
        {
          $set: {
            status: data.status,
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
    if (!updatedState) {
      throw new ResourceUnavailableError();
    }
    return updatedState;
  }
  throw new BadRequestError();
};
