const express = require("express");
const teacherRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const teacherTargetScope = require("../middleware/teachertargetscope");
const resolveTeacherId = require("../service/teacher.service/resolveteacherid.service");
const validateTeacherCreationCredentials = require("../middleware/validateteachercreationcredentials");
const createTeacherController = require("../controllers/createteachercontroller.controller");
const getTeacherController = require("../controllers/getteachercontroller.controller");
const updateTeacherController = require("../controllers/updateteachercontroller.controller");
const changeTeacherStatusController = require("../controllers/changeteacherstatuscontroller.controller");
const requiredReadPermission = "teacher.read";
const requiredCreatePermission = "teacher.create";
const requiredUpdatePermission = "teacher.update";
teacherRouter.post(
  "/teacher",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveTeacherId,
  teacherTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  validateTeacherCreationCredentials,
  createTeacherController.createTeacherController,
);
teacherRouter.get(
  "/teacher",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getTeacherController.getTeacherController,
);
teacherRouter.patch(
  "/teacher",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveTeacherId,
  teacherTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  validateTeacherCreationCredentials,
  updateTeacherController.updateTeacherController,
);
teacherRouter.patch(
  "/teacher/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveTeacherId,
  teacherTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeTeacherStatusController.changeTeacherStatusController,
);
module.exports = teacherRouter;
