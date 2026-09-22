const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const FeeStructure = require("../../models/feestructure");
exports.checkFeeStructureAvailability = async (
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
  const allowedFeeTypes = ["tuition", "admission", "exam", "other"];
  if (!allowedFeeTypes.includes(feeType)) {
    throw new BadRequestError();
  }
  let validatedDate = new Date(dueDate);
  if (isNaN(validatedDate.getTime())) {
    throw new BadRequestError();
  }
  let checkExistingRecord;
  try {
    checkExistingRecord = await FeeStructure.findOne({
      institutionId: authenticatedInstitutionId,
      academicYearId: academicYearId,
      classId: classId,
      feeType: feeType,
      dueDate: validatedDate,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (checkExistingRecord) {
    return true;
  }
  return false;
};
