const classServices = require("../service/class.service/classhandler");
exports.changeClassStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedClassId = req.resolvedClassId;
  const { status } = req.body;
  const data = {
    status: status,
    _id: resolvedClassId,
  };
  await classServices.changeClassStatus(data, authenticatedInstitutionId);
  return res.sendStatus(200);
};
