const { createTeacher } = require("../teacher.service/createteacher.service");
const { getTeacher } = require("../teacher.service/getteacher.service");
const { updateTeacher } = require("../teacher.service/updateteacher.service");
const {
  changeTeacherStatus,
} = require("../teacher.service/changeteacherstatus.service");
module.exports = {
  createTeacher,
  getTeacher,
  updateTeacher,
  changeTeacherStatus,
};
