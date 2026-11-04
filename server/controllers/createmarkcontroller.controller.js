const markServices = require("../service/mark.service/markservicehandler");
exports.createMarkController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.verifiedAccessToken.userId;
  const targetStudentId = req.resolvedStudentId;
  const departmentId = req.resolvedDepartmentId;
  const assessmentId = req.resolvedAssessmentId;
  const { marksObtained } = req.body;
  await markServices.createMark(
    authenticatedInstitutionId,
    targetStudentId,
    assessmentId,
    marksObtained,
    authenticatedUserId,
    departmentId,
  );
  return res.sendStatus(201);
};
