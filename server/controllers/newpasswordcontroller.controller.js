const passwordService = require("../service/newpassword.service");
exports.newPassword = async (req, res, next) => {
  const { userId, sessionId } = req.verifiedSession;
  const { newPassword } = req.body;
  const newPassworddata = {
    newPassword: newPassword,
    userId: userId,
    sessionId: sessionId,
  };
  await passwordService.orchestratePasswordChange(newPassworddata, sessionId);
  res.status(200).json({
    passwordChanged: true,
    message: "Please log in with your updated credentials",
  });
};
