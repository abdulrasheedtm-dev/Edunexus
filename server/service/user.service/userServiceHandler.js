const { createUser } = require("../user.service/createuser.service");
const { getUser } = require("../user.service/getuser.service");
const {
  changeUserStatus,
} = require("../user.service/changeuserstatus.service");
const { listUsers } = require("../user.service/listalluser.service");
module.exports = {
  createUser,
  getUser,
  changeUserStatus,
  listUsers,
};
