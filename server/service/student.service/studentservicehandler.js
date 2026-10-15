const { createStudent } = require("../student.service/createstudent.service");
const { getStudent } = require("../student.service/getstudent.service");
const { updateStudent } = require("../student.service/updatestudent.service");
const {
  changeStudentStatus,
} = require("../student.service/changestatus.service");
module.exports = {
  createStudent,
  getStudent,
  updateStudent,
  changeStudentStatus,
};
