const subjectServices = require("../service/subject.service/subjectservicehandler");
exports.getSubjectController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { status } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const data = {
    page: page,
    limit: limit,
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
