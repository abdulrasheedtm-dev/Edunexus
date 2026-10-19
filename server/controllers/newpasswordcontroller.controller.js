const passwordService = require("../service/newpassword.service");
const { disconnectUserSocket } = require("../service/socketHandler.service");
exports.newPassword = async (req, res, next) => {
  const { userId, sessionId } = req.verifiedSession;
  const { newPassword } = req.body;
  const authenticatedUserRole = req.userContext.role;
  const authenticatedInstitutionId = req.userContext.institutionId;
  const newPassworddata = {
    newPassword: newPassword,
    userId: userId,
    sessionId: sessionId,
  };
  await passwordService.orchestratePasswordChange(
    newPassworddata,
    sessionId,
    authenticatedUserRole,
    authenticatedInstitutionId,
  );
  await disconnectUserSocket(userId);
  res.status(200).json({
    passwordChanged: true,
    message: "Please log in with your updated credentials",
  });
};
