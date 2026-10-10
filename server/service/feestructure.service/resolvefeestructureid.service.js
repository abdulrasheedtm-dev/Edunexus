const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const FeeStructure = require("../../models/feestructure");
exports.resolveFeeStructureId = async (
  authenticatedInstitutionId,
  classId,
  academicYearId,
  feeType,
  dueDate,
) => {
  if (
    !authenticatedInstitutionId ||
    !classId ||
    !academicYearId ||
    !feeType ||
    !dueDate
  ) {
    throw new InvalidRequestError();
  }
  let retrievedFeeStructure;
  try {
    retrievedFeeStructure = await FeeStructure.findOne({
      institutionId: authenticatedInstitutionId,
      classId: classId,
      academicYearId: academicYearId,
      feeType: feeType,
      dueDate: dueDate,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedFeeStructure) {
    throw new ResourceUnavailableError();
  }
  const data = {
    institutionId: retrievedFeeStructure.institutionId.toString(),
    feeStructureId: retrievedFeeStructure._id.toString(),
  };
  return data;
};
