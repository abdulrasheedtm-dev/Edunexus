const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Department = require("../../models/department");
exports.resolveDepartment = async (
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
  return retrievedDepartment._id.toString();
};
