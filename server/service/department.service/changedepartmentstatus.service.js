const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Department = require("../../models/department");
exports.changeDepartmentStatus = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedDepartment;
  try {
    retrievedDepartment = await Department.findOne({
      _id: data.departmentId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartment) {
    throw new ResourceUnavailableError();
  }
  if (data.status === "active" || data.status === "inactive") {
    let updatedDepartment;
    try {
      updatedDepartment = await Department.findOneAndUpdate(
        { _id: data.departmentId, institutionId: authenticatedInstitutionId },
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
      if (error.code === 11000) {
        throw new ConflictError();
      }
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (!updatedDepartment) {
      throw new ResourceUnavailableError();
    }
    return updatedDepartment;
  }
  throw new BadRequestError();
};
