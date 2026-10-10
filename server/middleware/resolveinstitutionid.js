const resolveInstitutionId = require("../service/institution.service/resolveinstitutionid.service");
const institutionIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { institutionCode, name } = req.body;
  const retrievedInstitutionId =
    await resolveInstitutionId.resolveInstitutionId(
      authenticatedInstitutionId,
      institutionCode,
      name,
    );
  req.resolvedInstitutionId = retrievedInstitutionId;
  next();
};
module.exports = institutionIdResolver;
