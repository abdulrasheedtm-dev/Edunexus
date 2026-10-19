const classServices = require("../service/class.service/classhandler");
exports.getClassController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolveAcademicYearId;
  const { status, page, limit } = req.query;
  const data = {
    status: status,
    academicYearId: academicYearId,
    page: Number(page),
    limit: Number(limit),
  };
  const retrievedClasses = await classServices.getClass(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    response: retrievedClasses,
  });
};
