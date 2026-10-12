const teacherServices = require("../service/teacher.service/teacherservicehandler");
exports.updateTeacherController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.verifiedAccessToken.userId;
  const {
    dateOfBirth,
    contactInformation,
    qualification,
    specialization,
    joiningDate,
  } = req.body;
  const data = {
    dateOfBirth: dateOfBirth,
    contactInformation: contactInformation,
    qualification: qualification,
    specialization: specialization,
    joiningDate: joiningDate,
  };
  await teacherServices.updateTeacher(
    authenticatedInstitutionId,
    authenticatedUserId,
    data,
  );
  return res.sendStatus(200);
};
