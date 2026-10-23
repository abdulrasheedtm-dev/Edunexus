const express = require("express");
const teacherAssignmentRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const resolveDepartmentId = require("../middleware/resolvedepartmentforteachetassignment");
const resolveAcademicYearId = require("../middleware/resolveacademicyearidforteacherassignments");
const resolveSubjectId = require("../middleware/resolvesubjectidforteacherassignment");
const resolveClassId = require("../middleware/resolveclassidforteacherassignment");
const resolveUserId = require("../middleware/resolveuseridforuser");
const resolveUserIdforGet = require("../middleware/resolveuseridforget");
const resolveTeacherAssignmentId = require("../middleware/resolveteacherassignmentidforteacherassignment");
const teacherAssignemntCreatTargetScope = require("../middleware/teacherassignmentcreatetargetscope");
const teacherAssignmentExistingTargetScope = require("../middleware/teacherassignmentexistingtargetscope");
const createTeacherAssigmentController = require("../controllers/createteacherassignmentcontroller.controller");
const getTeacherAssignmentController = require("../controllers/getteacherassignmentcontroller.controller");
const changeTeacherAssignmentStatus = require("../controllers/changeteacherassignmentcontroller.controller");
const requiredReadPermission = "teacher.read";
const requiredCreatePermission = "teacher.create";
const requiredUpdatePermission = "teacher.update";
teacherAssignmentRouter.post(
  "/teacherassignment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveAcademicYearId,
  resolveClassId,
  resolveSubjectId,
  resolveUserId,
  teacherAssignemntCreatTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  createTeacherAssigmentController.createTeacherAssigmentController,
);
teacherAssignmentRouter.get(
  "/teacherassignment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  resolveUserIdforGet,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getTeacherAssignmentController.getTeacherAssignmentController,
);
teacherAssignmentRouter.patch(
  "/teacherassignment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveAcademicYearId,
  resolveClassId,
  resolveSubjectId,
  resolveUserId,
  resolveTeacherAssignmentId,
  teacherAssignmentExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeTeacherAssignmentStatus.changeTeacherAssignmentStatus,
);
module.exports = teacherAssignmentRouter;
