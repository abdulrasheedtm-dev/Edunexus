const resolveAcademicYear = require("../service/class.service/resolveacademicyearid.service");
const academicYearResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { academicYear } = req.query;
  const resolvedAcademicYear = await resolveAcademicYear.resolveAcademicYear(
    authenticatedInstitutionId,
    academicYear,
  );
  if (!resolvedAcademicYear) {
    return next();
  }
  req.resolveAcademicYearId = resolvedAcademicYear.academicYearId;
  next();
};
module.exports = academicYearResolver;
