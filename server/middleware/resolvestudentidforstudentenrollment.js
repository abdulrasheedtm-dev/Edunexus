const studentIdResolver = require("../service/studentenrollment.service/resolvestudentid.service");
const resolveStudentId = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { institutionalId } = req.query;
  const resolvedStudentId = await studentIdResolver.resolveStudentId(
    authenticatedInstitutionId,
    institutionalId,
  );
  req.resolvedStudentId = resolvedStudentId;
  next();
};
module.exports = resolveStudentId;
