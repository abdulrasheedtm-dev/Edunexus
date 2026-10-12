const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Notice = require("../../models/notice");
exports.createNotice = async (
  authenticatedInstitutionId,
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
    !noticeDate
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
  return createdNotice;
};
