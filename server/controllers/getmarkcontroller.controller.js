const markServices = require("../service/mark.service/markservicehandler");
exports.getMarkController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.verifiedAccessToken.userId;
  const { page, limit } = req.query;
  const data = {
    page: Number(page),
    limit: Number(limit),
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
