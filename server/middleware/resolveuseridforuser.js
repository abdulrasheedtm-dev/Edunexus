const resolveUserId = require("../service/user.service/resolveuserid.service");
const userIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { institutionalId } = req.body;
  const retrievedUser = await resolveUserId.resolveUserId(
    authenticatedInstitutionId,
    institutionalId,
  );
  req.resolvedUserId = retrievedUser.userId;
  req.resolvedInstitutionId = retrievedUser.institutionId;
  next();
};
module.exports = userIdResolver;
