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
  const allowedRoles = [
    "owner",
    "principal",
    "admin",
    "accountant",
    "hod",
    "teacher",
  ];
  let skip;
  if (data) {
    if (data.actor) {
      if (data.actor === "user") {
        query.actor = data.actor;
      } else if (data.actor === "system") {
        query.actor = data.actor;
      } else {
        throw new InvalidRequestError();
      }
    }
    if (data.userId) {
      if (data.userId === null || data.userId === undefined) {
        throw new BadRequestError();
      }
      query.userId = data.userId;
    }
    if (data.role) {
      if (
        data.role === null ||
        data.role === undefined ||
        !allowedRoles.includes(data.role)
      ) {
        throw new BadRequestError();
      }
      query.role = data.role;
    }
    if (data.action) {
      if (data.action === null || data.action === undefined) {
        throw new BadRequestError();
      }
      query.action = data.action;
    }
    if (data.resource) {
      if (data.resource.resourceType) {
        if (
          data.resource.resourceType === null ||
          data.resource.resourceType === undefined
        ) {
          throw new BadRequestError();
        }
        query.resource = {
          resourceType: data.resource.resourceType,
        };
      }
    }
    if (data.resource) {
      if (data.resource.resourceId) {
        if (
          data.resource.resourceId === null ||
          data.resource.resourceId === undefined
        ) {
          throw new BadRequestError();
        }
        query.resource = {
          ...query.resource,
          resourceId: data.resource.resourceId,
        };
      }
    }
    if (data.from || data.to) {
      query.createdAt = {};
      let fromDate;
      let toDate;
      if (data.from) {
        fromDate = new Date(data.from);
        if (fromDate instanceof Date && !isNaN(fromDate.getTime())) {
          fromDate.setHours(0, 0, 0, 0);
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
  const publicAuditData = retrievedAuditEvents.map((audit) => ({
    resource: {
      resourceType: audit.resource.resourceType,
      publicResourceId: audit.resource.publicResourceId,
    },
    changes: {
      before: audit.changes.before,
      after: audit.changes.after,
    },
    publicEventId: audit.publicEventId,
    actor: audit.actor,
    usersIntitutionalId: audit.usersIntitutionalId,
    role: audit.role,
    action: audit.action,
    reason: audit.reason,
    createdAt: audit.createdAt,
  }));
  let eventData = {
    data: publicAuditData,
    pagination: {
      page: page,
      limit: limit,
      total: totalNumberOfEntries,
      totalPages: totalPages,
    },
  };
  return eventData;
};
