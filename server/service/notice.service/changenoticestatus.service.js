const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Notice = require("../../models/notice");
exports.changeNoticeStatus = async (
  authenticatedInstitutionId,
  noticeId,
  newStatus,
) => {
  if (!authenticatedInstitutionId || !noticeId || !newStatus) {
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
      { new: true, runValidators: true },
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
  return updatedNotice;
};
