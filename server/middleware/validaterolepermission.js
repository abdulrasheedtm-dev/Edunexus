const ForbiddenError = require("../errors/forbiddenerror");
const ValidateRolePermission = (req, res, next) => {
  const authenticatedRole = req.userContext.role;
  const { role } = req.body;
  const permissionMatrix = {
    owner: ["principal", "admin", "accountant", "hod", "teacher"],
    principal: ["admin", "accountant", "hod", "teacher"],
    admin: [],
    accountant: [],
    hod: [],
    teacher: [],
  };
  if (!permissionMatrix[authenticatedRole].includes(role)) {
    throw new ForbiddenError();
  }
  next();
};
module.exports = ValidateRolePermission;
