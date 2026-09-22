const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Mark = require("../../models/mark");
exports.checkMarkAvailability = async (
  authenticatedInstitutionId,
  studentId,
  assessmentId,
) => {
  if (!authenticatedInstitutionId || !studentId || !assessmentId) {
    throw new InvalidRequestError();
  }
  let retrievedInstitution;
  try {
    retrievedInstitution = await Institution.findById(
      authenticatedInstitutionId,
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedInstitution) {
    throw new ResourceUnavailableError();
  }
  if (retrievedInstitution.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let retrievedMark;
  try {
    retrievedMark = await Mark.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: studentId,
      assessmentId: assessmentId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (retrievedMark) {
    return true;
  }
  return false;
};
