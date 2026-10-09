const express = require("express");
const classRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const classExistingTargetScope = require("../middleware/classexistingresourcetargetscope");
const classIdResolver = require("../middleware/classidresolver");
const departmentAcademicYearResolver = require("../middleware/departmentandacademicyearresolverforclass");
const validateClassCreationCredentials = require("../middleware/validateclasscreationcredentials");
const validateClassUpdateCredentials = require("../middleware/validateclassupdatecredentials");
const academicYearResolver = require("../middleware/resolveacademiyearid");
const departmentResolver = require("../middleware/resolvedepartmentforclass");
const createClassTargetContext = require("../middleware/classcreatetargetcontext");
const createClassController = require("../controllers/createclasscontroller.controller");
const getClassController = require("../controllers/getclasscontroller.controller");
const changeClassStatusController = require("../controllers/changeclasscontroller.controller");
const updateClassController = require("../controllers/updateclasscontroller.controller");
const requiredReadPermission = "class.read";
const requiredCreatePermission = "class.create";
const requiredUpdatePermission = "class.update";
classRouter.post(
  "/class",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  departmentResolver,
  createClassTargetContext,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  validateClassCreationCredentials,
  createClassController.createClassController,
);
classRouter.get(
  "/class",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  academicYearResolver,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getClassController.getClassController,
);
classRouter.patch(
  "/class",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  departmentAcademicYearResolver,
  classIdResolver,
  classExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  validateClassUpdateCredentials,
  updateClassController.updateClassController,
);
classRouter.patch(
  "/class/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  departmentAcademicYearResolver,
  classIdResolver,
  classExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeClassStatusController.changeClassStatusController,
);
module.exports = classRouter;
