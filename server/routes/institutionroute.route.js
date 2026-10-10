const express = require("express");
const institutionRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const institutionExistingUpdateTargetScope = require("../middleware/institutionexistingupdatetargetscope");
const institutionIdResolver = require("../middleware/resolveinstitutionid");
const getInstitutionController = require("../controllers/getinstitutioncontroller.controller");
const changeInstitutionStatusController = require("../controllers/changeinstitutioncontroller.controller");
const updateInstitutionController = require("../controllers/updateinstitutionController.controller");
const validateInstitutionUpdateCredentials = require("../middleware/validateinstitutionupdatecredentials");
const requiredReadPermission = "institute.read";
const requiredUpdatePermission = "institute.update";
institutionRouter.get(
  "/institution",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  institutionIdResolver,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getInstitutionController.getInstitutionController,
);
institutionRouter.patch(
  "/institution",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  institutionIdResolver,
  institutionExistingUpdateTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  validateInstitutionUpdateCredentials,
  updateInstitutionController.updateInstitutionController,
);
institutionRouter.patch(
  "/institution/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  institutionIdResolver,
  institutionExistingUpdateTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeInstitutionStatusController.changeInstitutionStatusController,
);
module.exports = institutionRouter;
