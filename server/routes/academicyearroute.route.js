const express = require("express");
const academicYearRouter = express.Router();
const validateAcademicYearCrdentials = require("../middleware/validateacademicyearcredentials");
const validateAcademicYearUpdateCredentials = require("../middleware/academicyearupdatecredentialvalidation");
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const academicYearId = require("../middleware/extractacademicyearid");
const academicyearScopeContext = require("../middleware/getacademicyearauthenticatedscopecontext");
const academicYearTargetContext = require("../middleware/academicyeartargetcontext");
const academicYearScopeAuthorization = require("../middleware/academicyearscopeauthorization");
const academicYearCollectionTargetScope = require("../middleware/academicyearcollectiontargetscope");
const academicYearCreateController = require("../controllers/createacademicyear.controller");
const getAcademicYearController = require("../controllers/getacademicyear.controller");
const updateAcademicYearController = require("../controllers/updateacademicyear.controller");
const changeAcademicYearStatusController = require("../controllers/changeacademicyearstatus.controller");
const requiredReadPermission = "academic_year.read";
const requiredCreatePermission = "academic_year.create";
const requiredUpdatePermission = "academic_year.update";
academicYearRouter.get(
  "/academicYear",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  academicyearScopeContext,
  academicYearCollectionTargetScope,
  academicYearScopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getAcademicYearController.getAcademicYearController,
);
academicYearRouter.post(
  "/academicYear",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  academicyearScopeContext,
  academicYearCollectionTargetScope,
  academicYearScopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  validateAcademicYearCrdentials,
  academicYearCreateController.createAcademicServiceController,
);
academicYearRouter.patch(
  "/academicYear",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  academicYearId,
  academicyearScopeContext,
  academicYearTargetContext,
  academicYearScopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  validateAcademicYearUpdateCredentials,
  updateAcademicYearController.updateAcademicYear,
);
academicYearRouter.patch(
  "/academicYear/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  academicYearId,
  academicyearScopeContext,
  academicYearTargetContext,
  academicYearScopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeAcademicYearStatusController.changeAcademicYearStatus,
);
module.exports = academicYearRouter;
