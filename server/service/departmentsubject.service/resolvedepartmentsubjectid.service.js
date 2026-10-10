const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const DepartmentSubject = require("../../models/departmentsubject");
exports.resolveDepartmentSubjectId = async (
  authenticatedInstitutionId,
  departmentId,
  subjectId,
) => {
  if (!authenticatedInstitutionId || !departmentId || !subjectId) {
    throw new InvalidRequestError();
  }
  let retrievedDepartmentSubject;
  try {
    retrievedDepartmentSubject = await DepartmentSubject.findOne({
      institutionId: authenticatedInstitutionId,
      departmentId: departmentId,
      subjectId: subjectId,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartmentSubject) {
    throw new ResourceUnavailableError();
  }
  const data = {
    departmentSubjectId: retrievedDepartmentSubject._id.toString(),
    institutionId: retrievedDepartmentSubject.institutionId.toString(),
  };
  return data;
};
