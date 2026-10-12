const resolveAssessmentIdService = require("../service/mark.service/resolveassessmentid.service");
const resolveAssessmentId = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { title, assessmentDate } = req.body;
  const classId = req.resolvedClassId;
  const subjectId = req.resolvedSubjectId;
  const academicYearId = req.resolvedAcademicYearId;
  const resolvedAssessmentId = await resolveAssessmentIdService.getAssessmentId(
    authenticatedInstitutionId,
    classId,
    subjectId,
    academicYearId,
    title,
    assessmentDate,
  );
  req.resolvedAssessmentId = resolvedAssessmentId;
  next();
};
module.exports = resolveAssessmentId;
