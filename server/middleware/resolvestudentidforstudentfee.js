const studentIdResolver = require("../service/studentfee.service/resolvestudentid.service");
const resolveStudentId = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { institutionalId } = req.body;
  const resolvedStudentId = await studentIdResolver.resolveStudentId(
    authenticatedInstitutionId,
    institutionalId,
  );
  req.resolvedStudentId = resolvedStudentId;
  next();
};
module.exports = resolveStudentId;
