const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const StudentEnrollment = require("../../models/studentenrollment");
const Student = require("../../models/student");
const StudentFee = require("../../models/studentfee");
const FeeStructure = require("../../models/feestructure");
exports.createStudentFee = async (
  authenticatedInstitutionId,
  studentId,
  feeStructureId,
) => {
  if (!authenticatedInstitutionId || !studentId || !feeStructureId) {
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
  let retrievedFeeStructure;
  try {
    retrievedFeeStructure = await FeeStructure.findOne({
      institutionId: authenticatedInstitutionId,
      _id: feeStructureId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedFeeStructure) {
    throw new ResourceUnavailableError();
  }
  let retrievedStudent;
  try {
    retrievedStudent = await Student.findOne({
      institutionId: authenticatedInstitutionId,
      _id: studentId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudent) {
    throw new ResourceUnavailableError();
  }
  let retrievedStudentEnrollment;
  try {
    retrievedStudentEnrollment = await StudentEnrollment.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: studentId,
      classId: retrievedFeeStructure.classId,
      academicYearId: retrievedFeeStructure.academicYearId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudentEnrollment) {
    throw new ResourceUnavailableError();
  }
  let checkExistingObligation;
  try {
    checkExistingObligation = await StudentFee.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: studentId,
      feeStructureId: feeStructureId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (checkExistingObligation) {
    throw new ConflictError();
  }
  let createdStudentFeeRecord;
  try {
    createdStudentFeeRecord = new StudentFee({
      institutionId: authenticatedInstitutionId,
      studentId: studentId,
      feeStructureId: feeStructureId,
      amountDue: retrievedFeeStructure.amount,
      amountPaid: 0,
      dueDate: retrievedFeeStructure.dueDate,
      status: "pending",
    });
    await createdStudentFeeRecord.save();
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  return createdStudentFeeRecord;
};
