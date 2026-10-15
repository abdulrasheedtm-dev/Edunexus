const {
  createAssessment,
} = require("../assessment.service/createassessment.service");
const {
  getAssessment,
} = require("../assessment.service/getassignment.service");
const {
  updateAssessment,
} = require("../assessment.service/updateassessment.service");
const {
  changeAssessmentStatus,
} = require("../assessment.service/changeassessmentstatus.service");
module.exports = {
  createAssessment,
  getAssessment,
  updateAssessment,
  changeAssessmentStatus,
};
