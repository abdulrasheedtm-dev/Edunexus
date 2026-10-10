const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Department = require("../../models/department");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.resolveDepartmentId = async (
  authenticatedInstitutionId,
  departmentName,
) => {
  if (!authenticatedInstitutionId || !departmentName) {
    throw new InvalidRequestError();
  }
  let retrievedDepartment;
  try {
    retrievedDepartment = await Department.findOne({
      institutionId: authenticatedInstitutionId,
      name: departmentName,
    }).select("_id ");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartment) {
    throw new ResourceUnavailableError();
  }
  return retrievedDepartment._id.toString();
};
