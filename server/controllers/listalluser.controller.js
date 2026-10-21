const userService = require("../service/user.service/userServiceHandler");
exports.listAllUserController = async (req, res, next) => {
  const authenticatedInstitutionId = req.userContext.institutionId;
  const { role, status } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const data = {
    role: role,
    status: status,
    page: page,
    limit: limit,
  };
  const retrievedAllUser = await userService.listUsers(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json(retrievedAllUser);
};
