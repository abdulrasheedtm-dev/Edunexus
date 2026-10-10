const institutionServices = require("../service/institution.service/institutionservicehandler");
exports.getInstitutionController = async (req, res, next) => {
  const institutionId = req.resolvedInstitutionId;
  const institutionData =
    await institutionServices.getInstitution(institutionId);
  return res.status(200).json({
    success: true,
    data: institutionData,
  });
};
