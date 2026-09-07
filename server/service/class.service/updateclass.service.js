const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
const Class = require("../../models/class");
exports.updateClass = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId || !data._id) {
    throw new InvalidRequestError();
  }
  if (data.name === undefined) {
    throw new InvalidRequestError();
  }
  let retrievedClass;
  try {
    retrievedClass = await Class.findById(data._id);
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
  let updatedClass;
  try {
    updatedClass = await Class.findOneAndUpdate(
      { _id: data._id, institutionId: authenticatedInstitutionId },
      {
        $set: {
          name: data.name,
        },
      },
      { new: true, runValidators: true },
    );
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  if (!updatedClass) {
    throw new ResourceUnavailableError();
  }
  return updatedClass;
};
