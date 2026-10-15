const express = require("express");
const studentEnrollmentRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const resolveDepartmentId = require("../middleware/resolvedepartmentforstudentenrollment");
const resolveAcademicYearId = require("../middleware/resolveacademicyearidforstudentenrollment");
const resolveStudentId = require("../middleware/resolvestudentidforstudentenrollment");
const resolveClassId = require("../middleware/resolveclassidforstudentenrollment");
const resolveStudentEnrollmentId = require("../middleware/resolvestudentenrollmentidforstudentenrollment");
const studentEnrollmentCreatingTargetScope = require("../middleware/studentenrollmentcreatingtargetscope");
const studentEnrollmentExistingTargetScope = require("../middleware/studentenrollmentexistingtargetscope");
const createStudentEnrollmentController = require("../controllers/createstudentenrollmentcontroller.controller");
const getStudentEnrollmentController = require("../controllers/getstudentenrollmentcontroller.controller");
const changeStudentEnrollmentStatus = require("../controllers/changestudentenrollmentstatuscontroller.controller");
const requiredReadPermission = "student.read";
const requiredCreatePermission = "student.create";
const requiredUpdatePermission = "student.update";
studentEnrollmentRouter.post(
  "/studentenrollment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveAcademicYearId,
  resolveStudentId,
  resolveClassId,
  studentEnrollmentCreatingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  createStudentEnrollmentController.createStudentEnrollmentController,
);
studentEnrollmentRouter.get(
  "/studentenrollment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveStudentId,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getStudentEnrollmentController.getStudentEnrollmentController,
);
studentEnrollmentRouter.patch(
  "/studentenrollment/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveStudentId,
  resolveAcademicYearId,
  resolveStudentEnrollmentId,
  studentEnrollmentExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeStudentEnrollmentStatus.changeStudentEnrollmentStatusController,
);
module.exports = studentEnrollmentRouter;
