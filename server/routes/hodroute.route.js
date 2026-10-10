const express = require("express");
const hodRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const resolveUserId = require("../middleware/resolveuseridforhod");
const resolveDepartmentId = require("../middleware/resolvedepartmentidforhod");
const hodCreateTargetScope = require("../middleware/hodcreatetargetscope");
const hodExistingTargetScope = require("../middleware/hodexistingtargetscope");
const assignDepartmentHodController = require("../controllers/assignhodcontroller.controller");
const changeDepartmentHodController = require("../controllers/changedepartmenthodcontroller.controller");
const removeDepartmentHodController = require("../controllers/removedepartmenthodcontroller.controller");
const requiredUpdatePermission = "department.update";
const requiredCreatePermission = "department.create";
hodRouter.post(
  "/hod",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveUserId,
  hodCreateTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  assignDepartmentHodController.assignDepartmentHod,
);
hodRouter.patch(
  "/hod/change",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveUserId,
  hodExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeDepartmentHodController.changeDepartmentHod,
);
hodRouter.patch(
  "/hod/remove",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  hodExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  removeDepartmentHodController.removeDepartmentHod,
);
module.exports = hodRouter;
