const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Notice = require("../../models/notice");
const BadRequestError = require("../../errors/badrequest");
exports.getNotice = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalNotices;
  if (data) {
    if (data.page !== undefined) {
      if (!Number.isInteger(data.page) || data.page <= 0) {
        throw new BadRequestError();
      }
      page = data.page;
    }
    if (data.limit !== undefined) {
      if (!Number.isInteger(data.limit) || data.limit <= 0) {
        throw new BadRequestError();
      }
      if (data.limit > maxLimit) {
        throw new BadRequestError();
      }
      limit = data.limit;
    }
  }
  const skip = (page - 1) * limit;
  let retrievedInstitution;
  try {
    retrievedInstitution = await Institution.findById(
      authenticatedInstitutionId,
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedInstitution) {
    throw new ResourceUnavailableError();
  }
  if (retrievedInstitution.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let retrievedNotice;
  try {
    retrievedNotice = await Notice.find({
      institutionId: authenticatedInstitutionId,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    totalNotices = await Notice.countDocuments({
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalNotices / limit);
  const retrievedNotices = retrievedNotice.map((notice) => ({
    title: notice.title,
    content: notice.content,
    audience: notice.audience,
    status: notice.status,
    noticeDate: notice.noticeDate,
  }));
  let returnData = {
    data: retrievedNotices,
    pagination: {
      page: page,
      limit: limit,
      total: totalNotices,
      totalPages: totalPages,
    },
  };
  return returnData;
};
