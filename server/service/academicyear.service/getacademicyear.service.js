const AcademicYear = require("../../models/academicyear");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
exports.getAcademicYear = async (authenticatedInstitutionId) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedAcademicData;
  try {
    retrievedAcademicData = await AcademicYear.find({
      institutionId: authenticatedInstitutionId,
    }).sort({ startDate: 1 });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const academicYearData = retrievedAcademicData.map((academicYear) => ({
    label: academicYear.label,
    startDate: academicYear.startDate,
    endDate: academicYear.endDate,
    status: academicYear.status,
  }));
  return academicYearData;
};
