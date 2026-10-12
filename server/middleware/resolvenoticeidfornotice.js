const resolveNoticeId = require("../service/notice.service/resolvenoticeid.service");
const noticeIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { title, noticeDate } = req.body;
  const retrievedNoticeId = await resolveNoticeId.resolveNoticeId(
    authenticatedInstitutionId,
    title,
    noticeDate,
  );
  req.resolvedNoticeId = retrievedNoticeId;
  next();
};
module.exports = noticeIdResolver;
