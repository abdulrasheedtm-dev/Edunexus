const express = require("express");
const noticeRouter = express.Router();
const verifyAccessToken = require("../middleware/verifyaccesstoken");
const authenticatedSessionVerification = require("../middleware/verifiedtokensessionverification");
const authenticatedUserContext = require("../middleware/getauthenticatedusercontext");
const permissionEvaluator = require("../middlewarefactory/getrequiredpermission");
const scopeContext = require("../middleware/extractscopecontextresolver");
const scopeAuthorization = require("../middleware/scopeauthorization");
const collectionTargetScope = require("../middleware/collectiontargetscope");
const resolveNoticeId = require("../middleware/resolvenoticeidfornotice");
const createNoticeController = require("../controllers/createnoticecontroller.controller");
const getNoticeController = require("../controllers/getnoticecontroller.controller");
const changeNoticeStatusController = require("../controllers/changenoticestatuscontroller.controller");
const createNoticeTargetScope = require("../middleware/noticecreatetargetscope");
const existingNoticeTargetScope = require("../middleware/noticeexistingtargetscope");
const requiredReadPermission = "notice.read";
const requiredCreatePermission = "notice.create";
const requiredUpdatePermission = "notice.update";
noticeRouter.post(
  "/notice",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  createNoticeTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredCreatePermission),
  createNoticeController.createNoticeController,
);
noticeRouter.get(
  "/notice",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  collectionTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredReadPermission),
  getNoticeController.getNoticeController,
);
noticeRouter.patch(
  "/notice/status",
  verifyAccessToken,
  authenticatedSessionVerification,
  authenticatedUserContext,
  scopeContext,
  resolveNoticeId,
  existingNoticeTargetScope,
  scopeAuthorization,
  permissionEvaluator(requiredUpdatePermission),
  changeNoticeStatusController.changeNoticeStatusController,
);
module.exports = noticeRouter;
