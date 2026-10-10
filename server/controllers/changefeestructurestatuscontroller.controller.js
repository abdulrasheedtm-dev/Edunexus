const feeStructureServices = require("../service/feestructure.service/feestructurehandler");
exports.changeFeeStructureStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const feeStructureId = req.resolvedFeeStructureId;
  const { status } = req.body;
  const data = {
    status: status,
  };
  await feeStructureServices.changeFeeStructureStatus(
    authenticatedInstitutionId,
    feeStructureId,
    data,
  );
  return res.sendStatus(200);
};
