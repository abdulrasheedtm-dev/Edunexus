const authService = require("../service/auth.service");
const UnauthorizedError = require("../errors/unauthorizederror");
const passwordChangeTokenVerification = (req, res, next) => {
  let passwordChangeVerifiedToken;
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError();
  }
  const passwordChangeToken = authHeader.split(" ")[1];
  if (!passwordChangeToken) {
    throw new UnauthorizedError();
  }
  passwordChangeVerifiedToken =
    authService.verifypasswordchangetoken(passwordChangeToken);
  req.verifiedPasswordChangeToken = passwordChangeVerifiedToken;
  next();
};
module.exports = passwordChangeTokenVerification;
