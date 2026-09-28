const userService = require("../service/user.service/userServiceHandler");
exports.getUserController = async (req, res, next) => {
  const authenticatedUserId = req.userContext.userId;
  const authenticatedInstitutionId = req.userContext.institutionId;
  const retrievedUser = await userService.getUser(
    authenticatedInstitutionId,
    authenticatedUserId,
  );
  return res.status(200).json({
    retrievedUser,
  });
};
