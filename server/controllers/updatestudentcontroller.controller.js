const studentServices = require("../service/student.service/studentservicehandler");
exports.updateStudentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const studentId = req.resolvedStudentId;
  const { name, dateOfBirth, contactInformation } = req.body;
  const data = {
    studentId: studentId,
    name: name,
    dateOfBirth: dateOfBirth,
    contactInformation: contactInformation,
  };
  await studentServices.updateStudent(data, authenticatedInstitutionId);
  return res.sendStatus(200);
};
