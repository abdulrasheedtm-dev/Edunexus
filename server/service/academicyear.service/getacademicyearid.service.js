const AcademicYear = require("../../models/academicyear");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.getretrievedAcademicYearId = async (
  label,
  authenticatedInstitutionId,
) => {
  if (!authenticatedInstitutionId || !label) {
    throw new InvalidRequestError();
  }
  let retrievedAcademicYearId;
  try {
    retrievedAcademicYearId = await AcademicYear.findOne({
      institutionId: authenticatedInstitutionId,
      label: label,
    })
      .select("_id")
      .select("institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAcademicYearId) {
    throw new ResourceUnavailableError();
  }
  const academicYearId = {
    id: retrievedAcademicYearId._id,
    institutionId: retrievedAcademicYearId.institutionId,
  };
  return academicYearId;
};
