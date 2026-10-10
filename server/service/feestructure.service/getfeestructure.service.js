const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const FeeStructure = require("../../models/feestructure");
const BadRequestError = require("../../errors/badrequest");
exports.getFeeStructure = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let query = { institutionId: authenticatedInstitutionId };
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalFeeStructures;
  const allowedFeeTypes = ["tuition", "admission", "exam", "other"];
  if (data) {
    if (data.status) {
      if (data.status !== "active" && data.status !== "inactive") {
        throw new BadRequestError();
      }
      query.status = data.status;
    }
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
    if (data.feeType) {
      if (!allowedFeeTypes.includes(data.feeType)) {
        throw new BadRequestError();
      }
      query.feeType = data.feeType;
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
  let retrievedFeeStructure;
  try {
    retrievedFeeStructure = await FeeStructure.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("classId", "classCode name")
      .populate("academicYearId", "label");
    totalFeeStructures = await FeeStructure.countDocuments(query);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalFeeStructures / limit);
  const feeStructures = retrievedFeeStructure.map((fees) => ({
    classCode: fees.classId?.classCode,
    name: fees.classId?.name,
    label: fees.academicYearId?.label,
    feeType: fees.feeType,
    amount: fees.amount,
    dueDate: fees.dueDate,
    status: fees.status,
  }));
  let returnData = {
    data: feeStructures,
    pagination: {
      page: page,
      limit: limit,
      total: totalFeeStructures,
      totalPages: totalPages,
    },
  };
  return returnData;
};
