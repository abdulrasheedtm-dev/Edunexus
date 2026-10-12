const resolveSubjectId = require("../service/teacherAssignment.service/resolvesubjectid.service");
const subjectIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { subjectCode } = req.body;
  const retrievedSubjectId = await resolveSubjectId.resolveSubject(
    authenticatedInstitutionId,
    subjectCode,
  );
  req.resolvedSubjectId = retrievedSubjectId;
  next();
};
module.exports = subjectIdResolver;
