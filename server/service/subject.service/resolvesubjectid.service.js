const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Subject = require("../../models/subject");
exports.resolveSubject = async (authenticatedInstitutionId, subjectCode) => {
  if (!authenticatedInstitutionId || !subjectCode) {
    throw new InvalidRequestError();
  }
  let retrievedSubject;
  try {
    retrievedSubject = await Subject.findOne({
      institutionId: authenticatedInstitutionId,
      subjectCode: subjectCode,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedSubject) {
    throw new ResourceUnavailableError();
  }
  const data = {
    subjectId: retrievedSubject._id.toString(),
    institutionId: retrievedSubject.institutionId.toString(),
  };
  return data;
};
