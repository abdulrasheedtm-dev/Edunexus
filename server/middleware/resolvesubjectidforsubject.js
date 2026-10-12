const resolveSubjectId = require("../service/subject.service/resolvesubjectid.service");
const subjectIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { subjectCode } = req.body;
  const retrievedSubjectId = await resolveSubjectId.resolveSubject(
    authenticatedInstitutionId,
    subjectCode,
  );
  req.resolvedSubjectId = retrievedSubjectId.subjectId;
  req.resolvedInstitutionId = retrievedSubjectId.institutionId;
  next();
};
module.exports = subjectIdResolver;
