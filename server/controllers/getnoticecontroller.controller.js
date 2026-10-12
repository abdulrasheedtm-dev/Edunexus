const noticeServices = require("../service/notice.service/noticeservicehandler");
exports.getNoticeController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { page, title } = req.query;
  const data = {
    page: Number(page),
    title: Number(title),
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
