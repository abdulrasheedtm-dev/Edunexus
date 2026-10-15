const { createMark } = require("../mark.service/createmark.service");
const { getMark } = require("../mark.service/getmark.service");
const { updateMark } = require("../mark.service/updatemark.service");
module.exports = {
  createMark,
  getMark,
  updateMark,
};
