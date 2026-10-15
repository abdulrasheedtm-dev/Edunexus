const resolveTeacherId = require("../service/teacher.service/resolveteacherid.service");
const teacherIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { institutionalId } = req.body;
  const retrievedTeacher = await resolveTeacherId.resolveTeacherId(
    authenticatedInstitutionId,
    institutionalId,
  );
  req.resolvedTeacherId = retrievedTeacher.teacherId;
  next();
};
module.exports = teacherIdResolver;
