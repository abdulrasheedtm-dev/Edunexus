const feeStructureServices = require("../service/feestructure.service/feestructurehandler");
exports.getFeeStructureController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { status, feeType, page, limit } = req.query;
  const data = {
    status: status,
    feeType: feeType,
    page: Number(page),
    limit: Number(limit),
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
