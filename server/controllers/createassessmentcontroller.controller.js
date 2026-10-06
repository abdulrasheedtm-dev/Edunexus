const assessmentService = require("../service/assessment.service/assessmentservicehandler");
const createAssessmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const classId = req.resolvedClassId;
  const subjectId = req.resolvedSubjectId;
  const academicYearId = req.resolvedAcademicYearId;
  const { title, assessmentType, assessmentDate, maximumMark } = req.body;
  const assessmentData = {
    classId: classId,
    subjectId: subjectId,
    academicYearId: academicYearId,
    title: title,
    assessmentType: assessmentType,
    assessmentDate: assessmentDate,
    maximumMark: maximumMark,
  };
  await assessmentService.createAssessment(
    authenticatedInstitutionId,
    assessmentData,
  );
  return res.status(201).json({
    success: true,
  });
};
module.exports = createAssessmentController;
