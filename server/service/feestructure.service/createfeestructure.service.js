const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const FeeStructure = require("../../models/feestructure");
const Class = require("../../models/class");
const AcademicYear = require("../../models/academicyear");
exports.createFeeStructure = async (authenticatedInstitutionId, data) => {
  if (
    !authenticatedInstitutionId ||
    !data ||
    !data.classId ||
    !data.academicYearId ||
    !data.feeType ||
    data.amount === undefined ||
    !data.dueDate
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
  let retrievedAcademicYear;
  try {
    retrievedAcademicYear = await AcademicYear.findOne({
      institutionId: authenticatedInstitutionId,
      _id: data.academicYearId,
      status: "active",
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
  let retrievedClass;
  try {
    retrievedClass = await Class.findOne({
      institutionId: authenticatedInstitutionId,
      _id: data.classId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedClass) {
    throw new ResourceUnavailableError();
  }
  if (retrievedClass.academicYearId.toString() !== data.academicYearId) {
    throw new BadRequestError();
  }
  const allowedFeeTypes = ["tuition", "admission", "exam", "other"];
  if (!allowedFeeTypes.includes(data.feeType)) {
    throw new BadRequestError();
  }
  let validatedAmount = Number(data.amount);
  if (!Number.isFinite(validatedAmount)) {
    throw new BadRequestError();
  }
  if (validatedAmount <= 0) {
    throw new BadRequestError();
  }
  let validatedDate = new Date(data.dueDate);
  if (isNaN(validatedDate.getTime())) {
    throw new BadRequestError();
  }
  if (
    validatedDate < retrievedAcademicYear.startDate ||
    validatedDate > retrievedAcademicYear.endDate
  ) {
    throw new BadRequestError();
  }
  let checkExistingRecord;
  try {
    checkExistingRecord = await FeeStructure.findOne({
      institutionId: authenticatedInstitutionId,
      academicYearId: data.academicYearId,
      classId: data.classId,
      feeType: data.feeType,
      dueDate: validatedDate,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (checkExistingRecord) {
    throw new ConflictError();
  }
  let createdFeeStructureRecord;
  try {
    createdFeeStructureRecord = new FeeStructure({
      institutionId: authenticatedInstitutionId,
      classId: data.classId,
      academicYearId: data.academicYearId,
      feeType: data.feeType,
      amount: validatedAmount,
      dueDate: validatedDate,
      status: "active",
    });
    await createdFeeStructureRecord.save();
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    throw new ServiceUnavailableError();
  }
  return createdFeeStructureRecord;
};
