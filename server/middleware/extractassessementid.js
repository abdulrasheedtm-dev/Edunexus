const extractAssessmentIdService = require("../service/assessment.service/getassessmentid.service");
const extractAssessmentId = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { oldTitle, oldAssessmentDate } = req.body;
  const classId = req.resolvedClassId;
  const subjectId = req.resolvedSubjectId;
  const academicYearId = req.resolvedAcademicYearId;
  const resolvedAssessmentId = await extractAssessmentIdService.getAssessmentId(
    authenticatedInstitutionId,
    classId,
    subjectId,
    academicYearId,
    oldTitle,
    oldAssessmentDate,
  );
  req.resolvedAssessmentId = resolvedAssessmentId;
  next();
};
module.exports = extractAssessmentId;
