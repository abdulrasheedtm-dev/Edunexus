const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Payment = require("../../models/payment");
exports.getPayment = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalPayments;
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
  let retrievedPayment;
  try {
    retrievedPayment = await Payment.find({
      institutionId: authenticatedInstitutionId,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("studentId", "name");
    totalPayments = await Payment.countDocuments({
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalPayments / limit);
  if (retrievedPayment) {
    const retrievedPayments = retrievedPayment.map((payments) => ({
      name: payments.studentId?.name,
      amount: payments.amount,
      paymentId: payments.paymentId,
      paymentMethod: payments.paymentMethod,
      transactionReference: payments.transactionReference,
      paidAt: payments.paidAt,
      status: payments.status,
    }));
    let returnData = {
      data: retrievedPayments,
      pagination: {
        page: page,
        limit: limit,
        total: totalPayments,
        totalPages: totalPages,
      },
    };
    return returnData;
  }
  if (!retrievedPayment) {
    let returnData = {
      data: [],
      pagination: {
        page: page,
        limit: limit,
        total: totalPayments,
        totalPages: totalPages,
      },
    };
    return returnData;
  }
};
