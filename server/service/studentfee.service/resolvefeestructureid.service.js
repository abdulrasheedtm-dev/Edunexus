const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const FeeStructure = require("../../models/feestructure");
exports.resolveFeeStructureId = async (
  authenticatedInstitutionId,
  academicYearId,
  classId,
  feeType,
  dueDate,
) => {
  if (
    !authenticatedInstitutionId ||
    !academicYearId ||
    !classId ||
    !feeType ||
    !dueDate
  ) {
    throw new InvalidRequestError();
  }
  let retrievedFeeStructure;
  try {
    retrievedFeeStructure = await FeeStructure.findOne({
      institutionId: authenticatedInstitutionId,
      academicYearId: academicYearId,
      classId: classId,
      feeType: feeType,
      dueDate: dueDate,
    }).select("_id");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedFeeStructure) {
    throw new ResourceUnavailableError();
  }
  return retrievedFeeStructure._id.toString();
};
