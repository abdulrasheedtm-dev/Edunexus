const subjectServices = require("../service/subject.service/subjectservicehandler");
exports.createSubjectController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { subjectCode, name } = req.body;
  const data = {
    name: name,
    subjectCode: subjectCode,
  };
  await subjectServices.createSubject(data, authenticatedInstitutionId);
  return res.sendStatus(201);
};
