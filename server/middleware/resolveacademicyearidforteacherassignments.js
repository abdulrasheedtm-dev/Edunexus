const resolveAcademicYear = require("../service/teacherAssignment.service/resolveacademicyearid.service");
const academicYearResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { academicYear } = req.body;
  const academicYearId = await resolveAcademicYear.resolveAcademicYearId(
    academicYear,
    authenticatedInstitutionId,
  );
  req.resolvedAcademicYearId = academicYearId;
  next();
};
module.exports = academicYearResolver;
