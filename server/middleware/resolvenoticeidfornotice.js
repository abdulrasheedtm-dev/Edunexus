const resolveNoticeId = require("../service/notice.service/resolvenoticeid.service");
const noticeIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { title, noticeDate } = req.body;
  const retrievedNotice = await resolveNoticeId.resolveNoticeId(
    authenticatedInstitutionId,
    title,
    noticeDate,
  );
  req.resolvedNoticeId = retrievedNotice.noticeId;
  req.resolvedInstitutionId = retrievedNotice.institutionId;
  next();
};
module.exports = noticeIdResolver;
