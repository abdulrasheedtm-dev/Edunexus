const academicYearServices = require("../service/academicyear.service/academicservicehandler");
exports.getAcademicYearController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearDatas = await academicYearServices.getAcademicYearService(
    authenticatedInstitutionId,
  );
  return res.status(200).json(academicYearDatas);
};
