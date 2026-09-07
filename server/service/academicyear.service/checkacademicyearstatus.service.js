const AcademicYear = require("../../models/academicyear");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.checkAcademicYearAvailability = async (
  academicYearId,
  authenticatedInstitutionId,
) => {
  if (!academicYearId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedData;
  try {
    retrievedData = await AcademicYear.findById(academicYearId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedData) {
    throw new ResourceUnavailableError();
  }
  if (retrievedData.institutionId.toString() !== authenticatedInstitutionId) {
    throw new ResourceUnavailableError();
  }
  if (retrievedData.status === "active") {
    return true;
  }
  return false;
};
