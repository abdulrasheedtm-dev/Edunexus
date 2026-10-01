const createAcademicYearService = require("../academicyear.service/createacademicyear.service");
const getAcademicYearService = require("../academicyear.service/getacademicyear.service");
const updateAcademicYearService = require("../academicyear.service/updateacademicdata.service");
const changeAcademicYearService = require("../academicyear.service/changeacademicyearstatus.service");
const checkAcademicYearService = require("../academicyear.service/checkacademicyearstatus.service");
const getAcademicYearId = require("../academicyear.service/getacademicyearid.service");
module.exports = {
  createAcademicYearService,
  getAcademicYearService,
  updateAcademicYearService,
  changeAcademicYearService,
  checkAcademicYearService,
  getAcademicYearId,
};
