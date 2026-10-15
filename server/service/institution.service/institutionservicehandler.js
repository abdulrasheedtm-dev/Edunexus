const {
  getInstitution,
} = require("../institution.service/getinstitution.service");
const {
  changeInstitutionStatus,
} = require("../institution.service/changeinstitutionstatus.service");
const {
  updateInstitution,
} = require("../institution.service/updateinstitution.service");
module.exports = {
  getInstitution,
  changeInstitutionStatus,
  updateInstitution,
};
