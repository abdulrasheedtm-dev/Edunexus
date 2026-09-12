const auditEvent = require("../../models/auditevent");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
exports.createAuditEvent = async (auditData) => {
  if (
    !auditData ||
    !auditData.actor ||
    !auditData.actor.userId ||
    !auditData.actor.role ||
    !auditData.institutionId ||
    !auditData.action ||
    !auditData.resource ||
    !auditData.resource.resourceType ||
    !auditData.resource.resourceId
  ) {
    throw new InvalidRequestError();
  }
  let savedAuditEvent;
  try {
    let event;
    event = {
      actor: {
        userId: auditData.actor.userId,
        role: auditData.actor.role,
      },
      institutionId: auditData.institutionId,
      action: auditData.action,
      resource: {
        resourceType: auditData.resource.resourceType,
        resourceId: auditData.resource.resourceId,
      },
      reason: auditData.reason,
    };
    if (auditData.changes) {
      event.changes = {
        before: auditData.changes.before,
        after: auditData.changes.after,
      };
    }
    savedAuditEvent = new auditEvent(event);
    await savedAuditEvent.save();
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  return savedAuditEvent;
};
