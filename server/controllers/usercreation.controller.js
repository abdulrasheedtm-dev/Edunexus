const userService = require("../service/user.service/userServiceHandler");
exports.createUserController = async (req, res, next) => {
  const authenticatedInstitutionId = req.userContext.institutionId;
  const { name, email, password, role } = req.body;
  const createdUser = await userService.createUser(
    authenticatedInstitutionId,
    name,
    email,
    password,
    role,
  );
  return res.status(201).json({
    createdUser,
  });
};
