const paymentServices = require("../service/payment.service/paymentservicehandler");
exports.reversePaymentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { paymentId } = req.body;
  await paymentServices.reversePayment(authenticatedInstitutionId, paymentId);
  return res.sendStatus(200);
};
