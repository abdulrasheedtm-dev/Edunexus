const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Department = require("../../models/department");
exports.updateDepartment = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedDepartment;
  try {
    retrievedDepartment = await Department.findById(data.departmentId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartment) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedDepartment.institutionId.toString() !== authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  let updatedDepartment;
  if (data.name === undefined) {
    throw new InvalidRequestError();
  }
  try {
    updatedDepartment = await Department.findByIdAndUpdate(
      data.departmentId,
      {
        $set: { name: data.name },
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
  if (!updatedDepartment) {
    throw new ResourceUnavailableError();
  }
  return updatedDepartment;
};
