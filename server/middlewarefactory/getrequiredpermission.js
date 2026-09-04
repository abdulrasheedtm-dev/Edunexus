const authorizationservice = require("../service/authorization.service");
const ForbiddenError = require("../errors/forbiddenerror");
const requiredPermission = (requiredPermission) => {
  return (req, res, next) => {
    const userRole = req.userContext.role;
    const evaluatorResult = authorizationservice.evaluatePermission(
      userRole,
      requiredPermission,
    );
    if (!evaluatorResult) {
      throw new ForbiddenError();
    }
    next();
  };
};
module.exports = requiredPermission;
