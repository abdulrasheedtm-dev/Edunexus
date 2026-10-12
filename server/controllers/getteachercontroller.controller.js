const teacherServices = require("../service/teacher.service/teacherservicehandler");
exports.getTeacherController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { page, limit, status } = req.query;
  const data = {
    page: Number(page),
    limit: Number(limit),
    status: status,
  };
  const retrievedTeacher = await teacherServices.getTeacher(
    authenticatedInstitutionId,
    data,
  );
  return res
    .status(200)
    .json({
      success: true,
      data: retrievedTeacher.data,
      pagination: retrievedTeacher.pagination,
    });
};
