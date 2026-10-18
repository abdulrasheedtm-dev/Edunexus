const AcademicYear = require("../../models/academicyear");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
const {
  createAuditEvent,
} = require("../audit.service/createauditevent.service");
exports.changeAcademicYearStatus = async (
  data,
  authenticatedInstitutionId,
  authenticatedUserId,
  authenticatedUserRole,
) => {
  if (
    !data ||
    !authenticatedInstitutionId ||
    !authenticatedUserId ||
    !authenticatedUserRole
  ) {
    throw new InvalidRequestError();
  }
  if (!data._id) {
    throw new InvalidRequestError();
  }
  let existingAcademicData;
  try {
    existingAcademicData = await AcademicYear.findOne({
      _id: data._id,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!existingAcademicData) {
    throw new ResourceUnavailableError();
  }
  if (data.status !== "active" && data.status !== "inactive") {
    throw new BadRequestError();
  }
  if (existingAcademicData.status === data.status) {
    return existingAcademicData;
  }
  if (data.status === "active") {
    let isActive;
    try {
      isActive = await AcademicYear.exists({
        _id: { $ne: data._id },
        institutionId: authenticatedInstitutionId,
        status: "active",
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (isActive) {
      throw new ConflictError();
    }
  }
  let updatedData;
  try {
    updatedData = await AcademicYear.findOneAndUpdate(
      { _id: data._id, institutionId: authenticatedInstitutionId },
      { $set: { status: data.status } },
      { runValidators: true },
    );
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
  if (!updatedData) {
    throw new ResourceUnavailableError();
  }
  if (updatedData.status !== data.status) {
    const auditPayload = {
      actor: "user",
      userId: authenticatedUserId,
      role: authenticatedUserRole,
      institutionId: authenticatedInstitutionId,
      action: "ACADEMIC_YEAR_STATUS_CHANGED",
      resource: {
        resourceType: "academicYear",
        resourceId: updatedData._id,
      },
      changes: {
        before: { label: updatedData.label, status: updatedData.status },
        after: {
          label: updatedData.label,
          status: data.status,
        },
      },
      reason: null,
    };
    createAuditEvent(auditPayload).catch((error) => {
      console.error(
        `[Audit Failed] Failed to record ACADEMIC_YEAR_STATUS_CHANGED for academicYear ${updatedData._id}:`,
        error.message || error,
      );
    });
  }
  return updatedData;
};
