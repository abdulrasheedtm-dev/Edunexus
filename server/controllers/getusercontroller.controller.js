const userService = require("../service/user.service/userServiceHandler");
exports.getUserController = async (req, res, next) => {
  const authenticatedInstitutionId = req.userContext.institutionId;
  let { page, limit } = req.query;
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const data = {
    page: page,
    limit: limit,
  };
  const retrievedUser = await userService.getUser(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    data: retrievedUser.data,
    pagination: retrievedUser.pagination,
  });
};
