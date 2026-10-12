const teacherServices = require("../service/teacher.service/teacherservicehandler");
exports.createTeacherController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const targetUserId = req.verifiedAccessToken.userId;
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
  await teacherServices.createTeacher(
    authenticatedInstitutionId,
    targetUserId,
    data,
  );
  return res.sendStatus(201);
};
