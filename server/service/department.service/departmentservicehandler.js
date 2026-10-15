const {
  createDepartment,
} = require("../department.service/createdepartment.service");
const {
  getDepartment,
} = require("../department.service/getdepartment.service");
const {
  updateDepartment,
} = require("../department.service/updatedepartment.service");
const {
  changeDepartmentStatus,
} = require("../department.service/changedepartmentstatus.service");
module.exports = {
  createDepartment,
  getDepartment,
  updateDepartment,
  changeDepartmentStatus,
};
