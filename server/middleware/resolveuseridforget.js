const resolveUserId = require("../service/user.service/resolveuserid.service");
const userIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { institutionalId } = req.query;
  const retrievedUser = await resolveUserId.resolveUserId(
    authenticatedInstitutionId,
    institutionalId,
  );
  req.resolvedUserId = retrievedUser.userId;
  req.resolvedInstitutionId = retrievedUser.institutionId;
  req.resolvedRole = retrievedUser.role;
  next();
};
module.exports = userIdResolver;
