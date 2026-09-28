const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const StudentFee = require("../../models/studentfee");
exports.getStudentFee = async (authenticatedInstitutionId, studentFeeId) => {
  if (!authenticatedInstitutionId || !studentFeeId) {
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
  let retrievedStudentFee;
  try {
    retrievedStudentFee = await StudentFee.findOne({
      institutionId: authenticatedInstitutionId,
      _id: studentFeeId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudentFee) {
    throw new ResourceUnavailableError();
  }
  return retrievedStudentFee;
};
