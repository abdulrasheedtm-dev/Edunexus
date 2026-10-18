const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Notice = require("../../models/notice");
const {
  createAuditEvent,
} = require("../audit.service/createauditevent.service");
exports.changeNoticeStatus = async (
  authenticatedInstitutionId,
  authenticatedUserId,
  authenticatedUserRole,
  noticeId,
  newStatus,
) => {
  if (
    !authenticatedInstitutionId ||
    !noticeId ||
    !newStatus ||
    !authenticatedUserId ||
    !authenticatedUserRole
  ) {
    throw new InvalidRequestError();
  }
  if (newStatus !== "active" && newStatus !== "inactive") {
    throw new BadRequestError();
  }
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
  let updatedNotice;
  try {
    updatedNotice = await Notice.findOneAndUpdate(
      {
        institutionId: authenticatedInstitutionId,
        _id: noticeId,
      },
      {
        $set: {
          status: newStatus,
        },
      },
      { runValidators: true },
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!updatedNotice) {
    throw new ResourceUnavailableError();
  }
  if (updatedNotice.status !== newStatus) {
    const auditPayload = {
      actor: "user",
      userId: authenticatedUserId,
      role: authenticatedUserRole,
      institutionId: authenticatedInstitutionId,
      action: "NOTICE_STATUS_CHANGE",
      resource: {
        resourceType: "notice",
        resourceId: updatedNotice._id,
      },
      changes: {
        before: { status: updatedNotice.status },
        after: {
          status: newStatus,
        },
      },
      reason: null,
    };
    createAuditEvent(auditPayload).catch((error) => {
      console.error(
        `[Audit Failed] Failed to record NOTICE_STATUS_CHANGE for notice ${updatedNotice._id}:`,
        error.message || error,
      );
    });
  }
  return updatedNotice;
};
