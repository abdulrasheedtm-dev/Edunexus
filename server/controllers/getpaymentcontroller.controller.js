const paymentServices = require("../service/payment.service/paymentservicehandler");
exports.getPaymentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  let { page, limit } = req.query;
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const data = {
    page: page,
    limit: limit,
  };
  const retrievedPayments = await paymentServices.getPayment(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    data: retrievedPayments.data,
    pagination: retrievedPayments.pagination,
  });
};
