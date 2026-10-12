const express = require("express");
const markRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const resolveDepartmentId = require("../middleware/resolvedepartmentidformark");
const resolveAcademicYearId = require("../middleware/resolveacademicyearformark");
const resolveAssessmentId = require("../middleware/resolveassessmentidformark");
const resolveStudentId = require("../middleware/resolvestudentidformark");
const resolveSubjectId = require("../middleware/resolvesubjectifformark");
const resolveMarkId = require("../middleware/resolvemarkidformark");
const resolveClassId = require("../middleware/resolveclassidformark");
const markCreateTargetScope = require("../middleware/createmarktargetscope");
const markExistingTargetScope = require("../middleware/markexistingtargetcontext");
const createMarkController = require("../controllers/createmarkcontroller.controller");
const getMarkController = require("../controllers/getmarkcontroller.controller");
const updateMarkController = require("../controllers/updatemarkcontroller.controller");
const requiredReadPermission = "marks.read";
const requiredCreatePermission = "marks.create";
const requiredUpdatePermission = "marks.update";
markRouter.post(
  "/mark",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveAcademicYearId,
  resolveClassId,
  resolveStudentId,
  resolveSubjectId,
  resolveAssessmentId,
  markCreateTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  createMarkController.createMarkController,
);
markRouter.get(
  "/mark",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getMarkController.getMarkController,
);
markRouter.patch(
  "/mark",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveDepartmentId,
  resolveAcademicYearId,
  resolveClassId,
  resolveStudentId,
  resolveSubjectId,
  resolveAssessmentId,
  resolveMarkId,
  markExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  updateMarkController.updateMarkController,
);
module.exports = markRouter;
