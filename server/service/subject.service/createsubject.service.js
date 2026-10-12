const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const Subject = require("../../models/subject");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
exports.createSubject = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let institutionId;
  try {
    institutionId = await Institution.findById(authenticatedInstitutionId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!institutionId) {
    throw new ResourceUnavailableError();
  }
  if (institutionId.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let savedData;
  try {
    savedData = await new Subject({
      institutionId: authenticatedInstitutionId,
      subjectCode: data.subjectCode,
      name: data.name,
      status: "active",
    });
    await savedData.save();
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  return savedData;
};
