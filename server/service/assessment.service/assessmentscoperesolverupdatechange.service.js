const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Assessment = require("../../models/assessment");
exports.assessmentScopeResolver = async (
  authenticatedInstitutionId,
  resolvedAssessmentId,
) => {
  if (!authenticatedInstitutionId || !resolvedAssessmentId) {
    throw new InvalidRequestError();
  }
  let retrievedAssessment;
  try {
    retrievedAssessment = await Assessment.findOne({
      institutionId: authenticatedInstitutionId,
      _id: resolvedAssessmentId,
    }).select("institutionId classId subjectId academicYearId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAssessment) {
    throw new ResourceUnavailableError();
  }
  const resolvedScope = {
    institutionId: retrievedAssessment.institutionId.toString(),
    classId: retrievedAssessment.classId.toString(),
    subjectId: retrievedAssessment.subjectId.toString(),
    academicYearId: retrievedAssessment.academicYearId.toString(),
  };
  return resolvedScope;
};
