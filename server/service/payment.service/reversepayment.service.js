const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Payment = require("../../models/payment");
const StudentFee = require("../../models/studentfee");
const mongoose = require("mongoose");
exports.reversePayment = async (authenticatedInstitutionId, paymentId) => {
  if (!authenticatedInstitutionId || !paymentId) {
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
  let retrievedPayment;
  try {
    retrievedPayment = await Payment.findOne({
      institutionId: authenticatedInstitutionId,
      _id: paymentId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedPayment) {
    throw new ResourceUnavailableError();
  }
  if (retrievedPayment.status === "reversed") {
    return retrievedPayment;
  }
  let retrievedStudentFee;
  try {
    retrievedStudentFee = await StudentFee.findOne({
      institutionId: authenticatedInstitutionId,
      _id: retrievedPayment.studentFeeId,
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
  let newAmountPaid = retrievedStudentFee.amountPaid - retrievedPayment.amount;
  if (newAmountPaid < 0) {
    throw new BadRequestError();
  }
  let status;
  const currentDate = new Date();
  if (newAmountPaid === retrievedStudentFee.amountDue) {
    status = "paid";
  } else if (currentDate > retrievedStudentFee.dueDate) {
    status = "overdue";
  } else {
    status = "pending";
  }
  const session = await mongoose.startSession();
  await session.startTransaction();
  let reversedPayment;
  try {
    try {
      reversedPayment = await Payment.findOneAndUpdate(
        {
          institutionId: authenticatedInstitutionId,
          _id: paymentId,
          studentId: retrievedStudentFee.studentId,
          status: "completed",
        },
        {
          $set: {
            status: "reversed",
          },
        },
        { session, new: true, runValidators: true },
      );
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictError();
      }
      if (error.name === "ValidationError") {
        throw new BadRequestError();
      }
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (!reversedPayment) {
      throw new BadRequestError();
    }
    let reversedStudentFee;
    try {
      reversedStudentFee = await StudentFee.findOneAndUpdate(
        {
          institutionId: authenticatedInstitutionId,
          _id: retrievedPayment.studentFeeId,
          amountPaid: retrievedStudentFee.amountPaid,
        },
        {
          $set: {
            amountPaid: newAmountPaid,
            status: status,
          },
        },
        { session, new: true, runValidators: true },
      );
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
    if (!reversedStudentFee) {
      throw new BadRequestError();
    }
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
  return reversedPayment;
};
