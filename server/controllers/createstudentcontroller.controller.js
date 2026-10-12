const studentServices = require("../service/student.service/studentservicehandler");
exports.createStudentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { name, dateOfBirth, contactInformation } = req.body;
  const data = {
    name: name,
    dateOfBirth: dateOfBirth,
    contactInformation: contactInformation,
  };
  await studentServices.createStudent(data, authenticatedInstitutionId);
  return res.sendStatus(201);
};
