const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const DepartmentSubject = require("../../models/departmentsubject");
exports.checkDepartmentSubjectAvailability = async (
  departmentSubjectId,
  authenticatedInstitutionId,
) => {
  if (!departmentSubjectId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedDepartmentSubject;
  try {
    retrievedDepartmentSubject =
      await DepartmentSubject.findById(departmentSubjectId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartmentSubject) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedDepartmentSubject.institutionId.toString() !==
    authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  if (retrievedDepartmentSubject.status === "active") {
    return true;
  }
  return false;
};
