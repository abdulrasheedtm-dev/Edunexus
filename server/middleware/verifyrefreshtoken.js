const authService = require("../service/auth.service");
const UnauthorizedError = require("../errors/unauthorizederror");
const verifyRefreshToken = (req, res, next) => {
  const authheaders = req.headers["authorization"];
  if (!authheaders || !authheaders.startsWith("Bearer ")) {
    throw new UnauthorizedError();
  }
  const refreshtoken = authheaders.split(" ")[1];
  if (!refreshtoken) {
    throw new UnauthorizedError();
  }
  const verifiedRefreshToken = authService.verifyrefreshtoken(refreshtoken);
  req.verifiedRefreshToken = verifiedRefreshToken;
  req.rawRefreshToken = refreshtoken;
  next();
};
module.exports = verifyRefreshToken;
