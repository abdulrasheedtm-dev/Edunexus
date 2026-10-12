const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const StudentFee = require("../../models/studentfee");
exports.resolveStudentFeeId = async (
  authenticatedInstitutionId,
  studentId,
  feeStructureId,
) => {
  if (!authenticatedInstitutionId || !studentId || !feeStructureId) {
    throw new InvalidRequestError();
  }
  let retrievedStudentFee;
  try {
    retrievedStudentFee = await StudentFee.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: studentId,
      feeStructureId: feeStructureId,
    }).select("_id");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudentFee) {
    throw new ResourceUnavailableError();
  }
  return retrievedStudentFee._id.toString();
};
