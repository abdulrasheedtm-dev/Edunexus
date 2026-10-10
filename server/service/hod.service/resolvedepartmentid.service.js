const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Department = require("../../models/department");
exports.resolveDepartment = async (
  authenticatedInstitutionId,
  departmentCode,
  name,
) => {
  if (!authenticatedInstitutionId || !departmentCode || !name) {
    throw new InvalidRequestError();
  }
  let retrievedDepartment;
  try {
    retrievedDepartment = await Department.findOne({
      institutionId: authenticatedInstitutionId,
      departmentCode: departmentCode,
      name: name,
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
    institutionId: retrievedDepartment.institutionId.toString(),
    departmentId: retrievedDepartment._id.toString(),
  };
  return data;
};
