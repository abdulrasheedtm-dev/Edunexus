const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
const Subject = require("../../models/subject");
exports.changeSubjectStatus = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  if (!data._id) {
    throw new InvalidRequestError();
  }
  if (data.status !== "active" && data.status !== "inactive") {
    throw new BadRequestError();
  }
  let retrievedSubjectData;
  try {
    retrievedSubjectData = await Subject.findById(data._id);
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
  let updatedStatus;
  try {
    updatedStatus = await Subject.findOneAndUpdate(
      { _id: data._id, institutionId: authenticatedInstitutionId },
      {
        $set: {
          status: data.status,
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
  if (!updatedStatus) {
    throw new ResourceUnavailableError();
  }
  return updatedStatus;
};
