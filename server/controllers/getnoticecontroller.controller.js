const noticeServices = require("../service/notice.service/noticeservicehandler");
exports.getNoticeController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  let { page, limit, title } = req.query;
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const data = {
    page: page,
    title: title,
  };
  const retrievedNotice = await noticeServices.getNotice(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    data: retrievedNotice.data,
    pagination: retrievedNotice.pagination,
  });
};
