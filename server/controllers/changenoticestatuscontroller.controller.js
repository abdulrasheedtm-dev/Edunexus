const noticeServices = require("../service/notice.service/noticeservicehandler");
exports.changeNoticeStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const noticeId = req.resolvedNoticeId;
  const { newStatus } = req.body;
  await noticeServices.changeNoticeStatus(
    authenticatedInstitutionId,
    noticeId,
    newStatus,
  );
  return res.sendStatus(200);
};
