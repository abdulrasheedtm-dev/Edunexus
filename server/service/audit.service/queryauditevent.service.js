const auditEvent = require("../../models/auditevent");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
exports.queryAuditEvents = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let query = { institutionId: authenticatedInstitutionId };
  let page = 1;
  let limit = 20;
  const maxLimit = 100;
  let skip;
  if (data) {
    if (data.actor) {
      if (data.actor.userId) query.actor.userId = data.actor.userId;
      if (data.actor.role) query.actor.role = data.actor.role;
    }
    if (data.action) query.action = data.action;
    if (data.resource) {
      if (data.resource.resourceType)
        query.resource.resourceType = data.resource.resourceType;
      if (data.resource.resourceId)
        query.resource.resourceId = data.resource.resourceId;
    }
    if (data.from || data.to) {
      query.createdAt = {};
      let fromDate;
      let toDate;
      if (data.from) {
        fromDate = new Date(data.from);
        if (fromDate instanceof Date && !isNaN(fromDate.getTime())) {
          query.createdAt.$gte = fromDate;
        } else {
          throw new BadRequestError();
        }
      }
      if (data.to) {
        toDate = new Date(data.to);
        if (toDate instanceof Date && !isNaN(toDate.getTime())) {
          toDate.setHours(23, 59, 59, 999);
          query.createdAt.$lte = toDate;
        } else {
          throw new BadRequestError();
        }
      }
      if (data.from && data.to) {
        if (fromDate > toDate) {
          throw new BadRequestError();
        }
        query.createdAt.$gte = fromDate;
        query.createdAt.$lte = toDate;
      }
    }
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
  skip = (page - 1) * limit;
  let retrievedAuditEvents;
  let totalNumberOfEntries;
  try {
    retrievedAuditEvents = await auditEvent
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    totalNumberOfEntries = await auditEvent.countDocuments(query);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  let totalPages = Math.ceil(totalNumberOfEntries / limit);
  let eventData = {
    data: retrievedAuditEvents,
    pagination: {
      page: page,
      limit: limit,
      total: totalNumberOfEntries,
      totalPages: totalPages,
    },
  };
  return eventData;
};
