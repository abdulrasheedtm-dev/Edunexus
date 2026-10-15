const ForbiddenError = require("../errors/forbiddenerror");
const userService = require("../service/user.service/userServiceHandler");
exports.changeUserStatusController = async (req, res, next) => {
  try {
    const authenticatedInstitutionId = req.userContext.institutionId;
    const userId = req.resolvedUserId;
    const authenticatedUserId = req.userContext.userId;
    const { status } = req.body;
    if (status === "inactive" && authenticatedUserId === userId) {
      throw new ForbiddenError();
    }
    await userService.changeUserStatus(
      authenticatedInstitutionId,
      authenticatedUserId,
      status,
    );
    return res.sendStatus(200);
  } catch (error) {
    next(error);
  }
};
