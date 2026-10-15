const {
  assignDepartmentHOD,
} = require("../hod.service/assignhodtodepartment.service");
const {
  changeDepartmentHOD,
} = require("../hod.service/changedepartmenthod.service");
const {
  removeDepartmentHOD,
} = require("../hod.service/removedepartmenthod.service");
module.exports = {
  assignDepartmentHOD,
  changeDepartmentHOD,
  removeDepartmentHOD,
};
