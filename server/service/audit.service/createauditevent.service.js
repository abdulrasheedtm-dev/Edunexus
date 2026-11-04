const auditEvent = require("../../models/auditevent");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const User = require("../../models/user.model");
const nanoid = require("nanoid");
exports.createAuditEvent = async (auditData) => {
  if (
    !auditData ||
    !auditData.institutionId ||
    !auditData.action ||
    !auditData.actor
  ) {
    throw new InvalidRequestError();
  }
  let userInstitutionalId;
  try {
    userInstitutionalId = await User.findOne({
      institutionId: auditData.institutionId,
      _id: auditData.userId,
    }).select("institutionalId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  let savedAuditEvent;
  let event = {};
  if (auditData.actor === "user") {
    if (!auditData.userId || !auditData.role) {
      throw new InvalidRequestError();
    }
    event.actor = auditData.actor;
    event.userId = auditData.userId;
    event.role = auditData.role;
    event.usersIntitutionalId = userInstitutionalId.institutionalId;
  } else if (auditData.actor === "system") {
    event.actor = auditData.actor;
  } else {
    throw new InvalidRequestError();
  }
  if (auditData.resource) {
    if (!auditData.resource.resourceType || !auditData.resource.resourceId) {
      throw new InvalidRequestError();
    }
    event.resource = {
      resourceType: auditData.resource.resourceType,
      resourceId: auditData.resource.resourceId,
      publicResourceId: nanoid.nanoid(),
    };
  }
  event.institutionId = auditData.institutionId;
  event.publicEventId = nanoid.nanoid();
  event.action = auditData.action;
  event.reason = auditData.reason;
  if (auditData.changes) {
    event.changes = {
      before: auditData.changes.before,
      after: auditData.changes.after,
    };
  }
  try {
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
