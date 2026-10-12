const express = require("express");
const paymentRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const resolveDepartmentId = require("../middleware/resolvedepartmentforpayment");
const resolveAcademicYearId = require("../middleware/resolveacademicyearforpayment");
const resolveClassId = require("../middleware/resolveclassidforpayment");
const resolveStudentId = require("../middleware/resolvestudentidforpayment");
const resolveFeeStructureId = require("../middleware/resolvefeestructureidforpayment");
const resolveStudentFeeId = require("../middleware/resolvestudentfeeidforpayment");
const resolvePaymentId = require("../middleware/resolvepaymentidforpayment");
const paymentCreatingTargetScope = require("../middleware/paymentcreatetargetscope");
const paymentExistingTargetScope = require("../middleware/paymentexistingtargetscope");
const createPaymentController = require("../controllers/createpaymentcontroller.controller");
const getPaymentController = require("../controllers/getpaymentcontroller.controller");
const reversePaymentController = require("../controllers/reversepaymentcontroller.controller");
const requiredReadPermission = "payment.read";
const requiredCreatePermission = "payment.create";
const requiredUpdatePermission = "payment.update";
paymentRouter.post(
  "/payment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveAcademicYearId,
  resolveClassId,
  resolveStudentId,
  resolveFeeStructureId,
  resolveStudentFeeId,
  paymentCreatingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  createPaymentController.createPaymentController,
);
paymentRouter.get(
  "/payment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getPaymentController.getPaymentController,
);
paymentRouter.patch(
  "/payment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolvePaymentId,
  paymentExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  reversePaymentController.reversePaymentController,
);
module.exports = paymentRouter;
