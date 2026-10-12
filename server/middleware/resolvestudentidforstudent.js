const studentIdResolver = require("../service/student.service/resolvestudentid.service");
const resolveStudentId = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { institutionalId } = req.body;
  const resolvedStudent = await studentIdResolver.resolveStudentId(
    authenticatedInstitutionId,
    institutionalId,
  );
  req.resolvedStudentId = resolvedStudent.studentId;
  req.resolvedInstitutionId = resolvedStudent.institutionId;
  next();
};
module.exports = resolveStudentId;
