const subjectServices = require("../service/subject.service/subjectservicehandler");
exports.getSubjectController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { page, limit, status } = req.query;
  const data = {
    page: Number(page),
    limit: Number(limit),
    status: status,
  };
  const retrievedSubject = await subjectServices.getSubject(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    data: retrievedSubject.data,
    pagination: retrievedSubject.pagination,
  });
};
