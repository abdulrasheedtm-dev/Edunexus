const User = require("../../models/user.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const {
  createAuditEvent,
} = require("../audit.service/createauditevent.service");
exports.changeUserStatus = async (
  authenticatedInstitutionId,
  targetUserId,
  authenticatedUserId,
  authenticatedUserRole,
  status,
) => {
  if (
    !authenticatedInstitutionId ||
    !targetUserId ||
    !status ||
    !authenticatedUserId ||
    !authenticatedUserRole
  ) {
    throw new InvalidRequestError();
  }
  if (status !== "active" && status !== "inactive") {
    throw new BadRequestError();
  }
  let updatedUserStatus;
  try {
    updatedUserStatus = await User.findOneAndUpdate(
      { institutionId: authenticatedInstitutionId, _id: targetUserId },
      {
        $set: {
          status: status,
        },
      },
      { runValidators: true },
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!updatedUserStatus) {
    throw new ResourceUnavailableError();
  }
  const returnData = {
    institutionalId: updatedUserStatus.institutionalId,
    name: updatedUserStatus.name,
    role: updatedUserStatus.role,
    status: status,
  };
  if (updatedUserStatus.status !== status) {
    const auditPayload = {
      actor: "user",
      userId: authenticatedUserId,
      role: authenticatedUserRole,
      institutionId: authenticatedInstitutionId,
      action: "USER_STATUS_UPDATED",
      resource: {
        resourceType: "user",
        resourceId: targetUserId,
      },
      changes: {
        before: { status: updatedUserStatus.status },
        after: { status: status },
      },
      reason: null,
    };
    createAuditEvent(auditPayload).catch((error) => {
      console.error(
        `[Audit Failed] Failed to record USER_STATUS_UPDATED for user ${targetUserId}:`,
        error.message || error,
      );
    });
  }
  return returnData;
};
