const Institution = require("../../models/institution.model");
const Department = require("../../models/department");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
exports.createDepartment = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let institutionId;
  let savedDepartment;
  try {
    institutionId = await Institution.findById(authenticatedInstitutionId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!institutionId) {
    throw new ResourceUnavailableError();
  }
  if (institutionId.status !== "active") {
    throw new ResourceUnavailableError();
  }
  try {
    savedDepartment = await new Department({
      institutionId: authenticatedInstitutionId,
      departmentCode: data.departmentCode,
      name: data.name,
      status: "active",
    });
    await savedDepartment.save();
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  return savedDepartment;
};
