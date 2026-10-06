const assessmentService = require("../service/assessment.service/assessmentservicehandler");
const updateAssessmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedAssessmentId = req.resolvedAssessmentId;
  const { title, assessmentType, assessmentDate, maximumMark } = req.body;
  const assessmentData = {
    title: title,
    assessmentType: assessmentType,
    assessmentDate: assessmentDate,
    maximumMark: maximumMark,
  };
  await assessmentService.updateAssessment(
    authenticatedInstitutionId,
    resolvedAssessmentId,
    assessmentData,
  );
  return res.sendStatus(204);
};
module.exports = updateAssessmentController;
