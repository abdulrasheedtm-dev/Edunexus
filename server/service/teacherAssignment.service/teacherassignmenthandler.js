const {
  createTeacherAssignment,
} = require("../teacherAssignment.service/createteacherassignment.service");
const {
  getTeacherAssignment,
} = require("../teacherAssignment.service/getteacherassignment.service");
const {
  changeTeacherAssignmentStatus,
} = require("../teacherAssignment.service/changeteacherassignmentstatus.service");
module.exports = {
  createTeacherAssignment,
  getTeacherAssignment,
  changeTeacherAssignmentStatus,
};
