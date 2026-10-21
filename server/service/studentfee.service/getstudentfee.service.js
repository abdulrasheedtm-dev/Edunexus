const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const StudentFee = require("../../models/studentfee");
const BadRequestError = require("../../errors/badrequest");
exports.getStudentFee = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalStudentsFee;
  if (data) {
    if (data.page !== undefined) {
      if (!Number.isInteger(data.page) || data.page <= 0) {
        throw new BadRequestError();
      }
      page = data.page;
    }
    if (data.limit !== undefined) {
      if (!Number.isInteger(data.limit) || data.limit <= 0) {
        throw new BadRequestError();
      }
      if (data.limit > maxLimit) {
        throw new BadRequestError();
      }
      limit = data.limit;
    }
  }
  const skip = (page - 1) * limit;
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
    retrievedStudentFee = await StudentFee.find({
      institutionId: authenticatedInstitutionId,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("studentId", "name")
      .populate("feeStructureId", "feeType amount dueDate");
    totalStudentsFee = await StudentFee.countDocuments({
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalStudentsFee / limit);
  const retrievedStudentsFee = retrievedStudentFee.map((fees) => ({
    name: fees.studentId?.name,
    feetype: fees.feeStructureId?.feeType,
    amount: fees.feeStructureId?.amount,
    dueDate: fees.feeStructureId?.dueDate,
    amountPaid: fees.amountPaid,
    amountDue: fees.amountDue,
    status: fees.status,
  }));
  let returnData = {
    data: retrievedStudentsFee,
    pagination: {
      page: page,
      limit: limit,
      total: totalStudentsFee,
      totalPages: totalPages,
    },
  };
  return returnData;
};
