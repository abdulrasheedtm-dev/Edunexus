const authService = require("../service/auth.service");
const UnauthorizedError = require("../errors/unauthorizederror");
const VerifyAccessToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError();
  }
  const accessToken = authHeader.split(" ")[1];
  if (!accessToken) {
    throw new UnauthorizedError();
  }
  const verifiedAccessToken = authService.verifytoken(accessToken);
  req.verifiedAccessToken = verifiedAccessToken;
  next();
};
module.exports = VerifyAccessToken;
