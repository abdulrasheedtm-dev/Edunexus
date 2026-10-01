const academicYearServices = require("../service/academicyear.service/academicservicehandler");
exports.createAcademicServiceController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { label, startDate, endDate } = req.body;
  const data = {
    label: label,
    startDate: startDate,
    endDate: endDate,
  };
  const createdAcademicYear =
    await academicYearServices.createAcademicYearService(
      data,
      authenticatedInstitutionId,
    );
  const academicYearData = {
    label: createdAcademicYear.label,
    startDate: createdAcademicYear.startDate,
    endDate: createdAcademicYear.endDate,
    status: createdAcademicYear.status,
  };
  return res.status(201).json({
    details: academicYearData,
  });
};
