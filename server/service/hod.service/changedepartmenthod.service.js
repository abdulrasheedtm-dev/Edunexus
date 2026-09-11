const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Department = require("../../models/department");
const User = require("../../models/user.model");
exports.changeDepartmentHOD = async (
  departmentId,
  newHodUserId,
  authenticatedInstitutionId,
) => {
  if (!departmentId || !newHodUserId || !authenticatedInstitutionId) {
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
  if (retrievedDepartment.hodUserId.toString() === newHodUserId) {
    return retrievedDepartment;
  }
  let retrievedHodUser;
  try {
    retrievedHodUser = await User.findById(newHodUserId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedHodUser) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedHodUser.institutionId.toString() !== authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  if (retrievedHodUser.role !== "hod") {
    throw new InvalidRequestError();
  }
  if (retrievedHodUser.status !== "active") {
    throw new InvalidRequestError();
  }
  let checkExistingRecord;
  try {
    checkExistingRecord = await Department.findOne({
      institutionId: authenticatedInstitutionId,
      hodUserId: newHodUserId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (checkExistingRecord) {
    throw new ConflictError();
  }
  let updatedDepartmentHodUser;
  try {
    updatedDepartmentHodUser = await Department.findOneAndUpdate(
      { _id: departmentId, institutionId: authenticatedInstitutionId },
      {
        $set: {
          hodUserId: newHodUserId,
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
  if (!updatedDepartmentHodUser) {
    throw new ResourceUnavailableError();
  }
  return updatedDepartmentHodUser;
};
