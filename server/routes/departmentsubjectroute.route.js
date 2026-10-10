const express = require("express");
const departmentSubjectRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const resolveGetDepartmentId = require("../middleware/resolvedepartmentidfordepartmentsubject");
const resolveCreateDepartmentId = require("../middleware/resolvedepartmentcodefordepartmentsubjectforpatchcreate");
const resolveSubjectId = require("../middleware/resolvesubjectidfordepartmentsubject");
const validateDepartmentCode = require("../middleware/validatedepartmentcodefordepartmentsubject");
const validateDepartmentCodeGet = require("../middleware/validatedepartmentcodefordepartmentsubjectget");
const validateSubjectCode = require("../middleware/validatesubjectcodefordepartmentsubject");
const resolveDepartmentSubjectId = require("../middleware/resolvedepartmentsubjectidfordepartmentsubject");
const createDepartmentSubjectTargetContext = require("../middleware/departmentsubjectcreatetargetscope");
const existingDepartmentSubjectTargetContext = require("../middleware/departmentsubjectexistingtargetscope");
const createDepartmentSubjectController = require("../controllers/createdepartmentsubjectcontroller.controller");
const getDepartmentSubjectController = require("../controllers/getdepartmentsubjectcontroller.controller");
const changeDepartmentSubjectStatusController = require("../controllers/changedepartmentsubjectstatuscontroller.controller");
const requiredReadPermission = "department.read";
const requiredCreatePermission = "department.create";
const requiredUpdatePermission = "department.update";
departmentSubjectRouter.post(
  "/departmentsubject",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  validateDepartmentCode,
  resolveCreateDepartmentId,
  validateSubjectCode,
  resolveSubjectId,
  createDepartmentSubjectTargetContext,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  createDepartmentSubjectController.createDepartmentSubjectHandler,
);
departmentSubjectRouter.get(
  "/departmentsubject",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  validateDepartmentCodeGet,
  resolveGetDepartmentId,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getDepartmentSubjectController.getDepartmentSubjectHandler,
);
departmentSubjectRouter.patch(
  "/departmentsubject/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  validateDepartmentCode,
  resolveCreateDepartmentId,
  validateSubjectCode,
  resolveSubjectId,
  resolveDepartmentSubjectId,
  existingDepartmentSubjectTargetContext,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeDepartmentSubjectStatusController.changeDepartmentSubjectStatusController,
);
module.exports = departmentSubjectRouter;
