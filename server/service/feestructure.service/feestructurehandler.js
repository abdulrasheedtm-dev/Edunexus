const {
  createFeeStructure,
} = require("../feestructure.service/createfeestructure.service");
const {
  getFeeStructure,
} = require("../feestructure.service/getfeestructure.service");
const {
  changeFeeStructureStatus,
} = require("../feestructure.service/changefeestructurestatus.service");
module.exports = {
  createFeeStructure,
  getFeeStructure,
  changeFeeStructureStatus,
};
