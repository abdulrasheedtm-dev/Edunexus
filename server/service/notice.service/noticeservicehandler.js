const { createNotice } = require("../notice.service/createnotice.service");
const { getNotice } = require("../notice.service/getnotice.service");
const {
  changeNoticeStatus,
} = require("../notice.service/changenoticestatus.service");
module.exports = {
  createNotice,
  getNotice,
  changeNoticeStatus,
};
