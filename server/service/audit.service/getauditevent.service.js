const auditEvent = require("../../models/auditevent");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.getAuditEvent = async (auditEventId, authenticatedInstitutionId) => {
  if (!auditEventId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedAuditEvent;
  try {
    retrievedAuditEvent = await auditEvent.findById(auditEventId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAuditEvent) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedAuditEvent.institutionId.toString() !== authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  return retrievedAuditEvent;
};
