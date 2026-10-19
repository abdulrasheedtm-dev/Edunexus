const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Notice = require("../../models/notice");
const { getIo } = require("../../service/socketHandler.service");
const {
  createAuditEvent,
} = require("../audit.service/createauditevent.service");
exports.createNotice = async (
  authenticatedInstitutionId,
  authenticatedUserId,
  authenticatedUserRole,
  title,
  content,
  audience,
  noticeDate,
) => {
  if (
    !authenticatedInstitutionId ||
    !title ||
    !content ||
    !audience ||
    !noticeDate ||
    !authenticatedUserId ||
    !authenticatedUserRole
  ) {
    throw new InvalidRequestError();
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
  let validatedTitle = title.trim();
  if (validatedTitle === "") {
    throw new BadRequestError();
  }
  if (validatedTitle.length > 200) {
    throw new BadRequestError();
  }
  let validatedContent = content.trim();
  if (validatedContent === "") {
    throw new BadRequestError();
  }
  if (validatedContent.length > 10000) {
    throw new BadRequestError();
  }
  let validatedNoticeDate = new Date(noticeDate);
  if (isNaN(validatedNoticeDate.getTime())) {
    throw new BadRequestError();
  }
  validatedNoticeDate.setHours(0, 0, 0, 0);
  let createdNotice;
  const allowedAudience = ["all", "teachers", "students", "parents"];
  if (!allowedAudience.includes(audience)) {
    throw new BadRequestError();
  }
  try {
    createdNotice = new Notice({
      institutionId: authenticatedInstitutionId,
      title: validatedTitle,
      content: validatedContent,
      audience: audience,
      noticeDate: validatedNoticeDate,
      status: "active",
    });
    await createdNotice.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new ConflictError();
    }
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const auditPayload = {
    actor: "user",
    userId: authenticatedUserId,
    role: authenticatedUserRole,
    institutionId: authenticatedInstitutionId,
    action: "NOTICE_CREATED",
    resource: {
      resourceType: "notice",
      resourceId: createdNotice._id,
    },
    changes: {
      before: null,
      after: {
        title: createdNotice.title,
        audience: createdNotice.audience,
        status: createdNotice.status,
      },
    },
    reason: null,
  };
  createAuditEvent(auditPayload).catch((error) => {
    console.error(
      `[Audit Failed] Failed to record NOTICE_CREATED for notice ${createdNotice._id}:`,
      error.message || error,
    );
  });
  const noticePayload = {
    title: createdNotice.title,
    content: createdNotice.content,
    noticeDate: createdNotice.noticeDate,
    audience: createdNotice.audience,
    status: createdNotice.status,
    createdAt: createdNotice.createdAt,
  };
  try {
    let targetRoom;
    if (createdNotice.audience === "all") {
      targetRoom = `institution:${createdNotice.institutionId}`;
    } else if (createdNotice.audience === "teachers") {
      targetRoom = `institution:${createdNotice.institutionId}:role:teacher`;
    }
    if (targetRoom) {
      const io = getIo();
      io.to(targetRoom).emit("NOTICE_PUBLISHED", noticePayload);
    }
  } catch (socketError) {
    console.error(
      "[SOCKET BROADCAST FAILED]:",
      socketError.message || socketError,
    );
  }
  return createdNotice;
};
