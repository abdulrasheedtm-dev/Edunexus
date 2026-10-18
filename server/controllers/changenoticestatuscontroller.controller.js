const noticeServices = require("../service/notice.service/noticeservicehandler");
exports.changeNoticeStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const noticeId = req.resolvedNoticeId;
  const authenticatedUserId = req.userContext.userId;
  const authenticatedUserRole = req.userContext.role;
  const { newStatus } = req.body;
  await noticeServices.changeNoticeStatus(
    authenticatedInstitutionId,
    authenticatedUserId,
    authenticatedUserRole,
    noticeId,
    newStatus,
  );
  return res.sendStatus(200);
};
