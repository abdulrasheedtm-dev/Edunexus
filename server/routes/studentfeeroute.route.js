const express = require("express");
const studentFeeRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const resolveDepartmentId = require("../middleware/resolvedepartmentforstudentfee");
const resolveAcademicYearId = require("../middleware/resolveacademicyearforstudentfee");
const resolveStudentId = require("../middleware/resolvestudentidforstudentfee");
const resolveClassId = require("../middleware/resolveclassidforstudentfee");
const resolveFeeStructureId = require("../middleware/resolvefeestructureidforstudentfee");
const createFeeStructureTargetScope = require("../middleware/studentfeecreatetargetscope");
const createStudentFeeController = require("../controllers/createstudentfeecontroller.controller");
const getStudentFeeController = require("../controllers/getstudentfeecontroller.controller");
const requiredReadPermission = "fee_obligation.read";
const requiredCreatePermission = "fee_obligation.create";
studentFeeRouter.post(
  "/feeobligation",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveAcademicYearId,
  resolveClassId,
  resolveStudentId,
  resolveFeeStructureId,
  createFeeStructureTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  createStudentFeeController.createStudentFeeController,
);
studentFeeRouter.post(
  "/feeobligation",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getStudentFeeController.getStudentFeeController,
);
module.exports = studentFeeRouter;
