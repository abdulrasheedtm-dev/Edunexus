const resolvePaymentId = require("../service/payment.service/resolvepaymentid.service");
const paymentIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { paymentId } = req.body;
  const retrievedPayment = await resolvePaymentId.resolvePaymnetId(
    authenticatedInstitutionId,
    paymentId,
  );
  req.resolvedPaymentId = retrievedPayment.paymentId;
  req.resolvedInstitutionId = retrievedPayment.institutionId;
  next();
};
module.exports = paymentIdResolver;
