const userService = require("../service/user.service/userServiceHandler");
exports.createUserController = async (req, res, next) => {
  const authenticatedInstitutionId = req.userContext.institutionId;
  const authenticatedUserId = req.userContext.userId;
  const authenticatedUserRole = req.userContext.role;
  const { name, email, password, role } = req.body;
  const createdUser = await userService.createUser(
    authenticatedInstitutionId,
    authenticatedUserId,
    authenticatedUserRole,
    name,
    email,
    password,
    role,
  );
  return res.status(201).json({
    createdUser,
  });
};
