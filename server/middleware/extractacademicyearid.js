const academicYearService = require("../service/academicyear.service/academicservicehandler");
const extractacademicYear = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { oldLabel } = req.body;
  const academicYear = await academicYearService.getAcademicYearId(
    oldLabel,
    authenticatedInstitutionId,
  );
  req.resolvedAcademicYearId = academicYear.id;
  req.resolvedInstitutionId = academicYear.institutionId.toString();
  next();
};
module.exports = extractacademicYear;
