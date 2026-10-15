const { createSubject } = require("../subject.service/createsubject.service");
const { getSubject } = require("../subject.service/getsubject.service");
const { updateSubject } = require("../subject.service/updatesubject.service");
const {
  changeSubjectStatus,
} = require("../subject.service/changesubjectstatus.service");
module.exports = {
  createSubject,
  getSubject,
  updateSubject,
  changeSubjectStatus,
};
