const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Payment = require("../../models/payment");
exports.resolvePaymnetId = async (authenticatedInstitutionId, paymentId) => {
  if (!authenticatedInstitutionId || !paymentId) {
    throw new InvalidRequestError();
  }
  let retrievedPayment;
  try {
    retrievedPayment = await Payment.findOne({
      institutionId: authenticatedInstitutionId,
      paymentId: paymentId,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedPayment) {
    throw new ResourceUnavailableError();
  }
  const data = {
    institutionId: retrievedPayment.institutionId.toString(),
    paymentId: retrievedPayment._id.toString(),
  };
  return data;
};
