const userService = require("../service/user.service/userServiceHandler");
exports.changeUserStatusController = async (req, res, next) => {
  const authenticatedUserId = req.userContext.userId;
  const authenticatedInstitutionId = req.userContext.institutionId;
  const status = req.body;
  const updatedUserStatus = await userService.changeUserStatus(
    authenticatedInstitutionId,
    authenticatedUserId,
    status,
  );
  return res.status(200).json({
    updatedUserStatus,
  });
};
