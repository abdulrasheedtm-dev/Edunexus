const { createClass } = require("../class.service/createclass.service");
const { getClass } = require("../class.service/getclass.service");
const { updateClass } = require("../class.service/updateclass.service");
const {
  changeClassStatus,
} = require("../class.service/changeclassstatus.service");
module.exports = {
  createClass,
  getClass,
  updateClass,
  changeClassStatus,
};
