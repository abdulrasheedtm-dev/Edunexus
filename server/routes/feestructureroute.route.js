const express = require("express");
const feeStructureRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const validateFeeStructureCreationCredentials = require("../middleware/validatefeestructurecreationcredentials");
const validateFeeStructureChangeCredentials = require("../middleware/validatechangefeestructurecredentials");
const resolveDepartmentId = require("../middleware/resolvedepartmentidforfeestructure");
const resolveAcademicYearId = require("../middleware/resolveacademicyearforfeestructure");
const resolveClassId = require("../middleware/resolveclassidforfeestructure");
const resolveFeeStructureId = require("../middleware/resolvefeestructureidforfeestructure");
const feeStructureCreateTargetScope = require("../middleware/feestructurecreatetargetscope");
const feeStructureExistingTargetScope = require("../middleware/feestructureexistingtargetscope");
const createFeeStructureController = require("../controllers/createfeestructurecontroller.controller");
const getFeeStructureController = require("../controllers/getfeestructurecontroller.controller");
const changeFeeStructureStatusController = require("../controllers/changefeestructurestatuscontroller.controller");
const requiredReadPermission = "fee_structure.read";
const requiredCreatePermission = "fee_structure.create";
const requiredUpdatePermission = "fee_structure.update";
feeStructureRouter.post(
  "/feestructure",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveAcademicYearId,
  resolveClassId,
  feeStructureCreateTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  validateFeeStructureCreationCredentials,
  createFeeStructureController.createFeeStructureController,
);
feeStructureRouter.get(
  "/feestructure",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getFeeStructureController.getFeeStructureController,
);
feeStructureRouter.patch(
  "/feestructure/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveAcademicYearId,
  resolveClassId,
  resolveFeeStructureId,
  feeStructureExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  validateFeeStructureChangeCredentials,
  changeFeeStructureStatusController.changeFeeStructureStatusController,
);
module.exports = feeStructureRouter;
