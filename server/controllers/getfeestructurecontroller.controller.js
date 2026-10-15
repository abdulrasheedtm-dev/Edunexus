const feeStructureServices = require("../service/feestructure.service/feestructurehandler");
exports.getFeeStructureController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { status, feeType } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const data = {
    status: status,
    feeType: feeType,
    page: page,
    limit: limit,
  };
  const retrievedFeeStructures = await feeStructureServices.getFeeStructure(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    data: retrievedFeeStructures.data,
    pagination: retrievedFeeStructures.pagination,
  });
};
