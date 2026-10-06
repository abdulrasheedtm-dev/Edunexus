const assessmentResolver = require("../service/assessment.service/createassessmentresolver.service");
const createResolverAssessment = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { className, subjectCode, academicYear } = req.body;
  const ids = await assessmentResolver.createResolver(
    authenticatedInstitutionId,
    className,
    subjectCode,
    academicYear,
  );
  req.resolvedClassId = ids.classId;
  req.resolvedSubjectId = ids.subjectId;
  req.resolvedAcademicYearId = ids.academicYearId;
  next();
};
module.exports = createResolverAssessment;
