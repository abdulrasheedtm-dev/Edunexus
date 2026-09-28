const userService = require("../service/user.service/userServiceHandler");
exports.listAllUserController = async (req, res, next) => {
  const authenticatedInstitutionId = req.userContext.institutionId;
  const { role, status, page, limit } = req.body;
  const data = {
    role: role,
    status: status,
    page: page,
    limit: limit,
  };
  const retrievedAllUser = await userService.listAllUser(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json(retrievedAllUser);
};
