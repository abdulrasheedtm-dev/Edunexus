const ForbiddenError = require("../errors/forbiddenerror");
const userService = require("../service/user.service/userServiceHandler");
exports.changeUserStatusController = async (req, res, next) => {
  try {
    const authenticatedInstitutionId = req.userContext.institutionId;
    const userId = req.resolvedUserId;
    const authenticatedUserId = req.userContext.userId;
    const authenticatedUserRole = req.userContext.role;
    const { status } = req.body;
    if (status === "inactive" && authenticatedUserId === userId) {
      throw new ForbiddenError();
    }
    await userService.changeUserStatus(
      authenticatedInstitutionId,
      userId,
      authenticatedUserId,
      authenticatedUserRole,
      status,
    );
    return res.sendStatus(200);
  } catch (error) {
    next(error);
  }
};
