const Institution = require("../../models/institution.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.updateInstitution = async (data) => {
  if (!data) {
    throw new InvalidRequestError();
  }
  let updatedData;
  const ALLOWED_FIELDS = ["name", "email", "phone"];
  let fieldsToUpdate = {};
  ALLOWED_FIELDS.forEach((fields) => {
    if (data[fields] !== undefined) {
      fieldsToUpdate[fields] = data[fields];
    }
  });
  if (Object.keys(fieldsToUpdate).length === 0) {
    throw new InvalidRequestError();
  }
  if (!data._id) {
    throw new InvalidRequestError();
  }
  try {
    updatedData = await Institution.findByIdAndUpdate(
      data._id,
      {
        $set: fieldsToUpdate,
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
  if (!updatedData) {
    throw new ResourceUnavailableError();
  }
  return updatedData;
};
