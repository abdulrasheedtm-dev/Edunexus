const authService = require("../service/auth.service");
const UnauthorizedError = require("../errors/unauthorizederror");
const passwordChangeSessionValidator = async (req, res, next) => {
  const sessionId = req.verifiedPasswordChangeToken.sessionId;
  const retrievedSession =
    await authService.getpasswordchangesession(sessionId);
  if (
    retrievedSession.userId !== req.verifiedPasswordChangeToken.userId ||
    retrievedSession.sessionId !== req.verifiedPasswordChangeToken.sessionId ||
    Number(retrievedSession.authVersion) !==
      req.verifiedPasswordChangeToken.authVersion
  ) {
    throw new UnauthorizedError();
  }
  if (retrievedSession.sessionState !== "password_change_required") {
    throw new UnauthorizedError();
  }
  req.verifiedSession = retrievedSession;
  next();
};
module.exports = passwordChangeSessionValidator;
