const express = require("express");
const attendanceRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const attendanceCreateTargetScope = require("../middleware/attendancecreatetargetscope");
const attendanceExistingTargetScope = require("../middleware/attendanceexistingtargetscope");
const resolveAttendanceId = require("../middleware/resolveattendanceid");
const resolveAttendanceContext = require("../middleware/resolveattendancecontext");
const resolveAttendanceContextForNormalFlow = require("../middleware/resolveattendancefornormalflow");
const createAttendanceController = require("../controllers/createattendancecontroller.controller");
const getAttendanceController = require("../controllers/getattendancecontroller.controller");
const changeAttendanceStatusController = require("../controllers/changeattendancecontroller.controller");
const requiredReadPermission = "attendance.read";
const requiredCreatePermission = "attendance.mark";
const requiredUpdatePermission = "attendance.update";
attendanceRouter.post(
  "/attendance",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  resolveAttendanceContext,
  scopeContext,
  attendanceCreateTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  createAttendanceController.createAttendanceController,
);
attendanceRouter.get(
  "/attendance",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  resolveAttendanceContextForNormalFlow,
  collectionTargetScope,
  scopeContext,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getAttendanceController.getAttendanceController,
);
attendanceRouter.patch(
  "/attendance/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  resolveAttendanceContext,
  resolveAttendanceId,
  scopeContext,
  attendanceExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeAttendanceStatusController.changeAttendanceStatusController,
);
module.exports = attendanceRouter;
