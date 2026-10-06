const assessmentService = require("../service/assessment.service/assessmentservicehandler");
const changeAssessmentStatus = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedAssessmentId = req.resolvedAssessmentId;
  const { status } = req.body;
  const data = {
    status: status,
  };
  await assessmentService.changeAssessmentStatus(
    authenticatedInstitutionId,
    resolvedAssessmentId,
    data,
  );
  return res.sendStatus(204);
};
module.exports = changeAssessmentStatus;
