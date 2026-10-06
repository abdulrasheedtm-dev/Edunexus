const express = require("express");
const assessmentRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const validatedAssessmentCredentials = require("../middleware/validateassessmentcredentials");
const extractAssessmentId = require("../middleware/extractassessementid");
const assessmentCreateResolver = require("../middleware/assessmentcreateresolver");
const createAssessmentTargetContext = require("../middleware/assessmentcreatetargetcontext");
const updateAssessmentTargetScope = require("../middleware/assessmentexistingresoourcetargetscope");
const assessmentCreateController = require("../controllers/createassessmentcontroller.controller");
const assessmentGetController = require("../controllers/getassessmentcontroller.controller");
const assessmentUpdateController = require("../controllers/updateassessmentcontroller.controller");
const assessmentChangeController = require("../controllers/changeassessmentstatuscontroller.controller");
const requiredReadPermission = "assignment.read";
const requiredCreatePermission = "assignment.create";
const requiredUpdatePermission = "assignment.update";
assessmentRouter.post(
  "/assessment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  assessmentCreateResolver,
  createAssessmentTargetContext,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  validatedAssessmentCredentials,
  assessmentCreateController,
);
assessmentRouter.get(
  "/assessment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  assessmentGetController,
);
assessmentRouter.patch(
  "/assessment",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  assessmentCreateResolver,
  extractAssessmentId,
  scopeContext,
  updateAssessmentTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  validatedAssessmentCredentials,
  assessmentUpdateController,
);
assessmentRouter.patch(
  "/assessment/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  assessmentCreateResolver,
  extractAssessmentId,
  scopeContext,
  updateAssessmentTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  assessmentChangeController,
);
module.exports = assessmentRouter;
