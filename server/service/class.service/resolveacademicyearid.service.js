const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const AcademicYear = require("../../models/academicyear");
exports.resolveAcademicYear = async (
  authenticatedInstitutionId,
  academicYear,
) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  if (!academicYear) {
    return null;
  }
  let retrievedAcademicYear;
  try {
    retrievedAcademicYear = await AcademicYear.findOne({
      institutionId: authenticatedInstitutionId,
      label: academicYear,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAcademicYear) {
    throw new ResourceUnavailableError();
  }
  const data = {
    academicYearId: retrievedAcademicYear._id.toString(),
    academicYearLabel: retrievedAcademicYear.label,
  };
  return data;
};
