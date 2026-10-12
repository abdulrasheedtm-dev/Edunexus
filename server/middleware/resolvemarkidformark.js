const resolveMarkId = require("../service/mark.service/resolvemarkid.service");
const markIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const studentId = req.resolvedStudentId;
  const assessmentId = req.resolvedAssessmentId;
  const retrievedMark = await resolveMarkId.resolveMarkId(
    authenticatedInstitutionId,
    assessmentId,
    studentId,
  );
  req.resolvedMarkId = retrievedMark.markId;
  req.resolvedInstitutionId = retrievedMark.institutionId;
  next();
};
module.exports = markIdResolver;
