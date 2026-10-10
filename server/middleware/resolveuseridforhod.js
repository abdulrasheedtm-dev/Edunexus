const resolveUserId = require("../service/hod.service/resolveuserid.service");
const userIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { name, institutionalId } = req.body;
  const retrievedUserid = await resolveUserId.resolveUserId(
    authenticatedInstitutionId,
    institutionalId,
    name,
  );
  req.resolvedUserId = retrievedUserid;
  next();
};
module.exports = userIdResolver;
