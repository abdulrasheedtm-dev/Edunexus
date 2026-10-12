const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Mark = require("../../models/mark");
exports.resolveMarkId = async (
  authenticatedInstitutionId,
  assessmentId,
  studentId,
) => {
  if (!authenticatedInstitutionId || !assessmentId || !studentId) {
    throw new InvalidRequestError();
  }
  let retrievedMark;
  try {
    retrievedMark = await Mark.findOne({
      institutionId: authenticatedInstitutionId,
      assessmentId: assessmentId,
      studentId: studentId,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedMark) {
    throw new ResourceUnavailableError();
  }
  const data = {
    institutionId: retrievedMark.institutionId.toString(),
    markId: retrievedMark._id.toString(),
  };
  return data;
};
