const academicYearServices = require("../service/academicyear.service/academicservicehandler");
exports.changeAcademicYearStatus = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const { status } = req.body;
  const data = {
    _id: academicYearId,
    status: status,
  };
  await academicYearServices.changeAcademicYearService(
    data,
    authenticatedInstitutionId,
  );
  return res.status(200).json({
    success: true,
  });
};
