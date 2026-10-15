const {
  createStudentEnrollment,
} = require("./createstudentenrollment.service");
const { getStudentEnrollment } = require("./getstudentenrollment.service");
const {
  changeStudentEnrollmentStatus,
} = require("./changeenrollmentstatus.service");
module.exports = {
  createStudentEnrollment,
  getStudentEnrollment,
  changeStudentEnrollmentStatus,
};
