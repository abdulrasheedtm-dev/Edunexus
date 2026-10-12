const paymentServices = require("../service/payment.service/paymentservicehandler");
exports.getPaymentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { page, limit } = req.query;
  const data = {
    page: Number(page),
    limit: Number(limit),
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
