const AcademicYear = require("../../models/academicyear");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.getAcademicYear = async (
  academicYearId,
  authenticatedInstitutionId,
) => {
  if (!academicYearId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedAcademicData;
  try {
    retrievedAcademicData = await AcademicYear.findById(academicYearId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAcademicData) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedAcademicData.institutionId.toString() !==
    authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  return retrievedAcademicData;
};
