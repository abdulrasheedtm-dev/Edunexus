const institutionServices = require("../service/institution.service/institutionservicehandler");
exports.changeInstitutionStatusController = async (req, res, next) => {
  const institutionId = req.resolvedInstitutionId;
  const { status } = req.body;
  const data = {
    _id: institutionId,
    status: status,
  };
  await institutionServices.changeInstitutionStatus(data);
  return res.sendStatus(200);
};
