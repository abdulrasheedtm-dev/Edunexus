const teacherServices = require("../service/teacher.service/teacherservicehandler");
exports.changeTeacherStatusController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.verifiedAccessToken.userId;
  const { status } = req.body;
  const data = {
    status: status,
  };
  await teacherServices.changeTeacherStatus(
    authenticatedInstitutionId,
    authenticatedUserId,
    data,
  );
  return res.sendStatus(200);
};
