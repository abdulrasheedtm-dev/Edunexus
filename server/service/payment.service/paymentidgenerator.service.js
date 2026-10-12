const crypto = require("node:crypto");
exports.generatePaymentId = () => {
  const paymentId = crypto.randomUUID();
  return paymentId;
};
