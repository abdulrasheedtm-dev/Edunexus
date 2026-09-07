const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const DepartmentSubject = require("../../models/departmentsubject");
exports.getDepartmentSubject = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId || !data.departmentSubjectId) {
    throw new InvalidRequestError();
  }
  let retrievedDepartmentSubject;
  try {
    retrievedDepartmentSubject = await DepartmentSubject.findById(
      data.departmentSubjectId,
    );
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
  return retrievedDepartmentSubject;
};
