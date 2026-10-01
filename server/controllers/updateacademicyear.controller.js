const academicYearServices = require("../service/academicyear.service/academicservicehandler");
exports.updateAcademicYear = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const { newLabel, startDate, endDate } = req.body;
  const data = {
    _id: academicYearId,
    label: newLabel,
    startDate: startDate,
    endDate: endDate,
  };
  const updatedAcademicYear =
    await academicYearServices.updateAcademicYearService(
      data,
      authenticatedInstitutionId,
    );
  return res.status(200).json({
    data: updatedAcademicYear,
  });
};
