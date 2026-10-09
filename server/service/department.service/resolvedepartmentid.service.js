const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Department = require("../../models/department");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.resolveDepartmentId = async (
  authenticatedInstitutionId,
  departmentCode,
) => {
  if (!authenticatedInstitutionId || !departmentCode) {
    throw new InvalidRequestError();
  }
  let retrievedDepartment;
  try {
    retrievedDepartment = await Department.findOne({
      institutionId: authenticatedInstitutionId,
      departmentCode: departmentCode,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartment) {
    throw new ResourceUnavailableError();
  }
  const data = {
    departmentId: retrievedDepartment._id.toString(),
    institutionId: retrievedDepartment.institutionId.toString(),
  };
  return data;
};
