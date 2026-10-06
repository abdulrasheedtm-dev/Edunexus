const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Class = require("../../models/class");
exports.resolveDepartment = async (
  authenticatedInstitutionId,
  resolvedClassId,
) => {
  if (!authenticatedInstitutionId || !resolvedClassId) {
    throw new InvalidRequestError();
  }
  let retrievedClass;
  try {
    retrievedClass = await Class.findOne({
      institutionId: authenticatedInstitutionId,
      _id: resolvedClassId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedClass) {
    throw new ResourceUnavailableError();
  }
  const resolvedDepartmentId = retrievedClass.departmentId.toString();
  return resolvedDepartmentId;
};
