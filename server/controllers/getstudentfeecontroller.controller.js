const studentFeeServices = require("../service/studentfee.service/studentfeehandler");
exports.getStudentFeeController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccesstoken.institutionId;
  const { page, limit } = req.query;
  const data = {
    page: Number(page),
    limit: Number(limit),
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
