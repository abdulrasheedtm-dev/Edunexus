const express = require("express");
const departmentRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const validateDepartmentCreationCredentials = require("../middleware/validatedepartmentcreationinput");
const validateDepartmentUpdateInput = require("../middleware/validatedepartmentupdatecredentials");
const departmentIdResolver = require("../middleware/resolvedepartmentidfordepartment");
const departmentCreateTargetScope = require("../middleware/departmentcreatetargetscope");
const departmentExistingTargetScope = require("../middleware/existingdepartmenttargetscope");
const createDepartmentController = require("../controllers/createdepartmentcontroller.controller");
const getDepartmentController = require("../controllers/getdepartmentcontroller.controller");
const updateDepartmentController = require("../controllers/updatedepartmentcontroller.controller");
const changeDepartmentStatusController = require("../controllers/changedepartmentstatuscontroller.controller");
const requiredReadPermission = "department.read";
const requiredCreatePermission = "department.create";
const requiredUpdatePermission = "department.update";
departmentRouter.post(
  "/department",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  departmentCreateTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  validateDepartmentCreationCredentials,
  createDepartmentController.createDepartmentController,
);
departmentRouter.get(
  "/department",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getDepartmentController.getDepartmentController,
);
departmentRouter.patch(
  "/department",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  departmentIdResolver,
  departmentExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  validateDepartmentUpdateInput,
  updateDepartmentController.updateDepartmentController,
);
departmentRouter.patch(
  "/department/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  departmentIdResolver,
  departmentExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeDepartmentStatusController.changeDepartmentStatusController,
);
module.exports = departmentRouter;
