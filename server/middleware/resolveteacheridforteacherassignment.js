const resolveTeacherId = require("../service/teacherAssignment.service/resolveteacherid.service");
const teacherIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const authenticatedUserId = req.verifiedAccessToken.userId;
  const retrievedTeacher = await resolveTeacherId.resolveTeacherId(
    authenticatedInstitutionId,
    authenticatedUserId,
  );
  req.resolvedTeacherId = retrievedTeacher.teacherId;
  next();
};
module.exports = teacherIdResolver;
