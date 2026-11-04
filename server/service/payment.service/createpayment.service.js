const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const generatePaymentId = require("../payment.service/paymentidgenerator.service");
const Institution = require("../../models/institution.model");
const Payment = require("../../models/payment");
const StudentFee = require("../../models/studentfee");
const mongoose = require("mongoose");
const Student = require("../../models/student");
const {
  createAuditEvent,
} = require("../audit.service/createauditevent.service");
exports.createPayment = async (
  authenticatedInstitutionId,
  authenticatedUserId,
  authenticatedUserRole,
  studentFeeId,
  amount,
  paymentMethod,
  transactionReference,
  paidAt,
) => {
  if (
    !authenticatedInstitutionId ||
    !authenticatedUserId ||
    !authenticatedUserRole ||
    !studentFeeId ||
    amount === undefined ||
    !paymentMethod ||
    !paidAt
  ) {
    throw new InvalidRequestError();
  }
  let receivedTransactionReference = "No reference";
  if (transactionReference !== undefined) {
    receivedTransactionReference = transactionReference;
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
  let retrievedStudentFee;
  try {
    retrievedStudentFee = await StudentFee.findOne({
      institutionId: authenticatedInstitutionId,
      _id: studentFeeId,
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
  let outstanding =
    retrievedStudentFee.amountDue - retrievedStudentFee.amountPaid;
  if (outstanding <= 0) {
    throw new BadRequestError();
  }
  let validatedAmount = Number(amount);
  if (!Number.isFinite(validatedAmount)) {
    throw new BadRequestError();
  }
  if (validatedAmount <= 0) {
    throw new BadRequestError();
  }
  if (validatedAmount > outstanding) {
    throw new BadRequestError();
  }
  const session = await mongoose.startSession();
  session.startTransaction();
  let createdPayment;
  try {
    try {
      createdPayment = new Payment({
        institutionId: authenticatedInstitutionId,
        studentFeeId: studentFeeId,
        studentId: retrievedStudentFee.studentId,
        paymentId: generatePaymentId.generatePaymentId(),
        amount: validatedAmount,
        paymentMethod: paymentMethod,
        transactionReference: receivedTransactionReference,
        paidAt: paidAt,
        status: "completed",
      });
      await createdPayment.save({ session: session });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      if (error.name === "ValidationError") {
        throw new BadRequestError();
      }
      if (error.code === 11000) {
        throw new ConflictError();
      }
      throw new ServiceUnavailableError();
    }
    let updatedStudentFee;
    let amountPaid = retrievedStudentFee.amountPaid + validatedAmount;
    let status;
    const currentDate = new Date();
    if (amountPaid === retrievedStudentFee.amountDue) {
      status = "paid";
    } else if (currentDate > retrievedStudentFee.dueDate) {
      status = "overdue";
    } else {
      status = "pending";
    }
    try {
      updatedStudentFee = await StudentFee.findOneAndUpdate(
        {
          institutionId: authenticatedInstitutionId,
          studentId: retrievedStudentFee.studentId,
          _id: studentFeeId,
          amountDue: retrievedStudentFee.amountDue,
          amountPaid: retrievedStudentFee.amountPaid,
        },
        {
          $set: {
            amountPaid: amountPaid,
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
    if (!updatedStudentFee) {
      throw new BadRequestError();
    }
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
  const status = createdPayment.status;
  let studentId;
  try {
    studentId = await Student.findOne({
      institutionId: authenticatedInstitutionId,
      _id: createdPayment.studentId,
    }).select("institutionalId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const auditPayload = {
    actor: "user",
    userId: authenticatedUserId,
    role: authenticatedUserRole,
    institutionId: authenticatedInstitutionId,
    action: "PAYMENT_CREATED",
    resource: {
      resourceType: "payment",
      resourceId: createdPayment._id,
    },
    changes: {
      before: null,
      after: {
        amount: amount,
        paymentMethod: paymentMethod,
        status: status,
        studentId: studentId.institutionalId,
      },
    },
    reason: null,
  };
  createAuditEvent(auditPayload).catch((error) => {
    console.error(
      `[Audit Failed] Failed to record PAYMENT_CREATED for payment ${createdPayment._id}:`,
      error.message || error,
    );
  });
  return createdPayment;
};
