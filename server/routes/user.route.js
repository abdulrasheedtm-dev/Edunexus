const express = require("express");
const userRouter = express.Router();
const validateUserCredentials = require("../middleware/validateusercreationcredentials");
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const getAuthenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const roleMatrixVerification = require("../middleware/validaterolepermission");
const createUsercontroller = require("../controllers/usercreation.controller");
const getUserController = require("../controllers/getusercontroller.controller");
const changeUserStatusController = require("../controllers/changeuserstatus.controller");
const resolveUserId = require("../middleware/resolveuseridforuser");
const listAllUserController = require("../controllers/listalluser.controller");
const requiredPermission = "user.create";
const getRequiredPermission = "user.read";
const patchRequiredPermission = "user.update";
userRouter.post(
  "/user",
  verifyAccessToken,
  authenticatedSessionVerification,
  getAuthenticatedUserContext,
  permissionEvaluator(requiredPermission),
  roleMatrixVerification,
  validateUserCredentials,
  createUsercontroller.createUserController,
);
userRouter.get(
  "/user",
  verifyAccessToken,
  authenticatedSessionVerification,
  getAuthenticatedUserContext,
  permissionEvaluator(getRequiredPermission),
  getUserController.getUserController,
);
userRouter.patch(
  "/user/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  resolveUserId,
  getAuthenticatedUserContext,
  permissionEvaluator(patchRequiredPermission),
  changeUserStatusController.changeUserStatusController,
);
userRouter.get(
  "/users/allusers",
  verifyAccessToken,
  authenticatedSessionVerification,
  getAuthenticatedUserContext,
  permissionEvaluator(getRequiredPermission),
  listAllUserController.listAllUserController,
);
module.exports = userRouter;
