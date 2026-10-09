const classServices = require("../service/class.service/classhandler");
exports.updateClassController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedClassId = req.resolvedClassId;
  const { name } = req.body;
  const data = {
    name: name,
    _id: resolvedClassId,
  };
  await classServices.updateClass(data, authenticatedInstitutionId);
  return res.sendStatus(200);
};
