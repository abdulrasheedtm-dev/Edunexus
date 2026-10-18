const paymentServices = require("../service/payment.service/paymentservicehandler");
exports.reversePaymentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.userContext.userId;
  const authenticatedUserRole = req.userContext.role;
  const { paymentId, reason } = req.body;
  await paymentServices.reversePayment(
    authenticatedInstitutionId,
    paymentId,
    reason,
    authenticatedUserId,
    authenticatedUserRole,
  );
  return res.sendStatus(200);
};
