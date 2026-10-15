const markServices = require("../service/mark.service/markservicehandler");
exports.getMarkController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.verifiedAccessToken.userId;
  let { page, limit } = req.query;
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const data = {
    page: page,
    limit: limit,
  };
  const retrievedMarks = await markServices.getMark(
    authenticatedInstitutionId,
    authenticatedUserId,
    data,
  );
  return res.status(200).json({
    success: true,
    data: retrievedMarks.data,
    pagination: retrievedMarks.pagination,
  });
};
