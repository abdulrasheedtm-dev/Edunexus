const markServices = require("../service/mark.service/markservicehandler");
exports.updateMarkController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.verifiedAccessToken.userId;
  const markId = req.resolvedMarkId;
  const { marksObtained } = req.body;
  await markServices.updateMark(
    authenticatedInstitutionId,
    markId,
    marksObtained,
    authenticatedUserId,
  );
  return res.sendStatus(200);
};
