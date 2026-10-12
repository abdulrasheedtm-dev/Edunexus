const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Notice = require("../../models/notice");
const BadRequestError = require("../../errors/badrequest");
exports.resolveNoticeId = async (
  authenticatedInstitutionId,
  title,
  noticeDate,
) => {
  if (!authenticatedInstitutionId || !title || !noticeDate) {
    throw new InvalidRequestError();
  }
  let validatedNoticeDate = new Date(noticeDate);
  if (isNaN(validatedNoticeDate.getTime())) {
    throw new BadRequestError();
  }
  validatedNoticeDate.setHours(0, 0, 0, 0);
  let retrievedNotice;
  try {
    retrievedNotice = await Notice.findOne({
      institutionId: authenticatedInstitutionId,
      title: title,
      noticeDate: validatedNoticeDate,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedNotice) {
    throw new ResourceUnavailableError();
  }
  const data = {
    institutionId: retrievedNotice.institutionId.toString(),
    noticeId: retrievedNotice._id.toString(),
  };
  return data;
};
