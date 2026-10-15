const {
  createAttendance,
} = require("../attendance.service/createattendance.service");
const {
  getAttendance,
} = require("../attendance.service/getattendance.service");
const {
  changeAttendanceStatus,
} = require("../attendance.service/changeattendancestatus.service");
module.exports = {
  createAttendance,
  getAttendance,
  changeAttendanceStatus,
};
