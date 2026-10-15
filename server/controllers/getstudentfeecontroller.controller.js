const studentFeeServices = require("../service/studentfee.service/studentfeehandler");
exports.getStudentFeeController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  let { page, limit } = req.query;
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const data = {
    page: page,
    limit: limit,
  };
  const retrievedStudentFee = await studentFeeServices.getStudentFee(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    data: retrievedStudentFee.data,
    pagination: retrievedStudentFee.pagination,
  });
};
