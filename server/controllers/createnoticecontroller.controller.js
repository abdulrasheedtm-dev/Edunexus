const noticeServices = require("../service/notice.service/noticeservicehandler");
exports.createNoticeController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.userContext.userId;
  const authenticatedUserRole = req.userContext.role;
  const { title, content, audience, noticeDate } = req.body;
  await noticeServices.createNotice(
    authenticatedInstitutionId,
    authenticatedUserId,
    authenticatedUserRole,
    title,
    content,
    audience,
    noticeDate,
  );
  return res.sendStatus(201);
};
