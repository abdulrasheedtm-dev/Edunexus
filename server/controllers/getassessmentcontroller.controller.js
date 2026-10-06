const assessmentService = require("../service/assessment.service/assessmentservicehandler");
const getAssessmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const retrievedAssessmentData = await assessmentService.getAssessment(
    authenticatedInstitutionId,
  );
  return res.status(200).json({
    success: true,
    data: retrievedAssessmentData,
  });
};
module.exports = getAssessmentController;
