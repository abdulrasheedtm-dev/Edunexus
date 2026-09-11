const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Department = require("../../models/department");
exports.removeDepartmentHOD = async (
  departmentId,
  authenticatedInstitutionId,
) => {
  if (!departmentId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedDepartment;
  try {
    retrievedDepartment = await Department.findById(departmentId);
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
  if (retrievedDepartment.status !== "active") {
    throw new BadRequestError();
  }
  if (!retrievedDepartment.hodUserId) {
    throw new BadRequestError();
  }
  let updatedDepartmentHod;
  try {
    updatedDepartmentHod = await Department.findOneAndUpdate(
      { _id: departmentId, institutionId: authenticatedInstitutionId },
      {
        $set: {
          hodUserId: null,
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
  if (!updatedDepartmentHod) {
    throw new ResourceUnavailableError();
  }
  return updatedDepartmentHod;
};
