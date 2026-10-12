const subjectServices = require("../service/subject.service/subjectservicehandler");
exports.changeSubjectStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const subjectId = req.resolvedSubjectId;
  const { status } = req.body;
  const data = {
    subjectId: subjectId,
    status: status,
  };
  await subjectServices.changeSubjectStatus(data, authenticatedInstitutionId);
  return res.sendStatus(200);
};
