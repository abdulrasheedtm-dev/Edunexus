const paymentServices = require("../service/payment.service/paymentservicehandler");
exports.createPaymentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.userContext.userId;
  const authenticatedUserRole = req.userContext.role;
  const studentFeeId = req.resolvedStudentFeeId;
  const { amount, paymentMethod, transactionReference, paidAt } = req.body;
  await paymentServices.createPayment(
    authenticatedInstitutionId,
    authenticatedUserId,
    authenticatedUserRole,
    studentFeeId,
    amount,
    paymentMethod,
    transactionReference,
    paidAt,
  );
  return res.sendStatus(201);
};
