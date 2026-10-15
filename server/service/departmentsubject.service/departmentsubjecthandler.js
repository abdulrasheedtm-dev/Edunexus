const {
  createDepartmentSubject,
} = require("../departmentsubject.service/createdepartmentsubject.service");
const {
  getDepartmentSubject,
} = require("../departmentsubject.service/getdepartmentsubject.service");
const {
  changeDepartmentSubjectStatus,
} = require("../departmentsubject.service/changedepartmentsubjectstatus.service");
module.exports = {
  createDepartmentSubject,
  getDepartmentSubject,
  changeDepartmentSubjectStatus,
};
