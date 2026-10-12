const subjectServices = require("../service/subject.service/subjectservicehandler");
exports.updateSubjectController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const subjectId = req.resolvedSubjectId;
  const { name } = req.body;
  const data = {
    subjectId: subjectId,
    name: name,
  };
  await subjectServices.updateSubject(data, authenticatedInstitutionId);
  return res.sendStatus(200);
};
