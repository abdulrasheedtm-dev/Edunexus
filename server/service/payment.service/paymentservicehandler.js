const { createPayment } = require("../payment.service/createpayment.service");
const { getPayment } = require("../payment.service/getpayment.service");
const { reversePayment } = require("../payment.service/reversepayment.service");
module.exports = {
  createPayment,
  getPayment,
  reversePayment,
};
