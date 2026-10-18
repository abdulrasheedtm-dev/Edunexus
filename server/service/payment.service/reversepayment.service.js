const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Payment = require("../../models/payment");
const StudentFee = require("../../models/studentfee");
const mongoose = require("mongoose");
const {
  createAuditEvent,
} = require("../audit.service/createauditevent.service");
exports.reversePayment = async (
  authenticatedInstitutionId,
  paymentId,
  reason,
  authenticatedUserId,
  authenticatedUserRole,
) => {
  if (
    !authenticatedInstitutionId ||
    !paymentId ||
    !reason ||
    !authenticatedUserId ||
    !authenticatedUserRole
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
  let retrievedPayment;
  try {
    retrievedPayment = await Payment.findOne({
      institutionId: authenticatedInstitutionId,
      paymentId: paymentId,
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
          paymentId: paymentId,
          studentId: retrievedStudentFee.studentId,
          status: "completed",
        },
        {
          $set: {
            status: "reversed",
          },
        },
        { session, runValidators: true },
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
  if (reversedPayment.status !== "reversed") {
    const auditPayload = {
      actor: "user",
      userId: authenticatedUserId,
      role: authenticatedUserRole,
      institutionId: authenticatedInstitutionId,
      action: "PAYMENT_REVERSED",
      resource: {
        resourceType: "payment",
        resourceId: reversedPayment._id,
      },
      changes: {
        before: {
          status: reversedPayment.status,
          amount: reversedPayment.amount,
        },
        after: { status: "reversed", amount: reversedPayment.amount },
      },
      reason: reason,
    };
    createAuditEvent(auditPayload).catch((error) => {
      console.error(
        `[Audit Failed] Failed to record PAYMENT_REVERSED for payment ${reversedPayment._id}:`,
        error.message || error,
      );
    });
  }
  return reversedPayment;
};
