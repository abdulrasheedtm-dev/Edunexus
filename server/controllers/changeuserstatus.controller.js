const ForbiddenError = require("../errors/forbiddenerror");
const userService = require("../service/user.service/userServiceHandler");
const { disconnectUserSocket } = require("../service/socketHandler.service");
exports.changeUserStatusController = async (req, res, next) => {
  try {
    const authenticatedInstitutionId = req.userContext.institutionId;
    const userId = req.resolvedUserId;
    const role = req.resolvedRole;
    const authenticatedUserId = req.userContext.userId;
    const authenticatedUserRole = req.userContext.role;
    const { status } = req.body;
    if (status === "inactive" && authenticatedUserId.toString() === userId) {
      throw new ForbiddenError();
    }
    if (status === "inactive" && role === "owner") {
      throw new ForbiddenError();
    }
    if (
      authenticatedUserRole === "principle" &&
      (role === "principle" || role === "owner")
    ) {
      throw new ForbiddenError();
    }
    await userService.changeUserStatus(
      authenticatedInstitutionId,
      userId,
      authenticatedUserId,
      authenticatedUserRole,
      status,
    );
    disconnectUserSocket(userId);
    return res.sendStatus(200);
  } catch (error) {
    next(error);
  }
};
