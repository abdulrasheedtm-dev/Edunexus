const express = require("express");
const subjectRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const resolveSubjectId = require("../middleware/resolvesubjectidforsubject");
const subjectCreateTargetScope = require("../middleware/subjectcreatetargetscope");
const subjectExistingTargetScope = require("../middleware/subjectexistingtargetscope");
const validateSubjectCreationCredentials = require("../middleware/validatesubjectcreationcredentials");
const validateSubjectUpdateCredentials = require("../middleware/validatesubjectupdatecredentials");
const createSubjectController = require("../controllers/createsubjectcontroller.controller");
const getSubjectController = require("../controllers/getsubjectcontroller.controller");
const updateSubjectController = require("../controllers/updatesubjectcontroller.controller");
const changeSubjectStatusController = require("../controllers/changesubjectstatuscontroller.controller");
const requiredReadPermission = "subject.read";
const requiredCreatePermission = "subject.create";
const requiredUpdatePermission = "subject.update";
subjectRouter.post(
  "/subject",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  subjectCreateTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  validateSubjectCreationCredentials,
  createSubjectController.createSubjectController,
);
subjectRouter.get(
  "/subject",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getSubjectController.getSubjectController,
);
subjectRouter.patch(
  "/subject",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveSubjectId,
  subjectExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  validateSubjectUpdateCredentials,
  updateSubjectController.updateSubjectController,
);
subjectRouter.patch(
  "/subject/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveSubjectId,
  subjectExistingTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeSubjectStatusController.changeSubjectStatusController,
);
module.exports = subjectRouter;
