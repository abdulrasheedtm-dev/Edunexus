const {
  createAcademicYear,
} = require("../academicyear.service/createacademicyear.service");
const {
  getAcademicYear,
} = require("../academicyear.service/getacademicyear.service");
const {
  updateAcademicYear,
} = require("../academicyear.service/updateacademicdata.service");
const {
  changeAcademicYearStatus,
} = require("../academicyear.service/changeacademicyearstatus.service");
const {
  checkAcademicYearAvailability,
} = require("../academicyear.service/checkacademicyearstatus.service");
const {
  getretrievedAcademicYearId,
} = require("../academicyear.service/getacademicyearid.service");
module.exports = {
  createAcademicYearService: createAcademicYear,
  getAcademicYearService: getAcademicYear,
  updateAcademicYearService: updateAcademicYear,
  changeAcademicYearService: changeAcademicYearStatus,
  checkAcademicYearService: checkAcademicYearAvailability,
  getAcademicYearId: getretrievedAcademicYearId,
};
