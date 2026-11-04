const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const DepartmentSubject = require("../../models/departmentsubject");
exports.getDepartmentSubject = async (
  departmentId,
  authenticatedInstitutionId,
) => {
  if (!authenticatedInstitutionId || !departmentId) {
    throw new InvalidRequestError();
  }
  let retrievedDepartmentSubject;
  try {
    retrievedDepartmentSubject = await DepartmentSubject.find({
      institutionId: authenticatedInstitutionId,
      departmentId: departmentId,
    }).populate("subjectId", "name subjectCode status");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartmentSubject) {
    throw new ResourceUnavailableError();
  }
  const departmentsubjects = retrievedDepartmentSubject.map((subjects) => ({
    subjectCode: subjects.subjectId.subjectCode,
    name: subjects.subjectId.name,
    status: subjects.status,
  }));
  return departmentsubjects;
};
