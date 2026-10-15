const express = require("express");
const studentRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const resolveStudentId = require("../middleware/resolvestudentidforstudent");
const studentCreatingTargetScope = require("../middleware/studentcreatetargetscope");
const studentExistingTargetScope = require("../middleware/studentexistingtargetscope");
const createStudentController = require("../controllers/createstudentcontroller.controller");
const getStudentController = require("../controllers/getstudentcontroller.controller");
const updateStudentController = require("../controllers/updatestudentcontroller.controller");
const changeStudentStatusController = require("../controllers/changestudentstatuscontroller.controller");
const validateStudentCredentials = require("../middleware/validatestudentcreationcredentials");
const requiredReadPermission = "student.read";
const requiredCreatePermission = "student.create";
const requiredUpdatePermission = "student.update";
studentRouter.post(
  "/student",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  studentCreatingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  validateStudentCredentials,
  createStudentController.createStudentController,
);
studentRouter.get(
  "/student",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getStudentController.getStudentController,
);
studentRouter.patch(
  "/student",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveStudentId,
  studentExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  validateStudentCredentials,
  updateStudentController.updateStudentController,
);
studentRouter.patch(
  "/student/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveStudentId,
  studentExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeStudentStatusController.changeStudentStatusController,
);
module.exports = studentRouter;
