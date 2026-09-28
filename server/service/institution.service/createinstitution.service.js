const Institution = require("../../models/institution.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
exports.createInstitution = async (data, session) => {
  if (!data) {
    throw new InvalidRequestError();
  }
  let savedData;
  let existingId;
  try {
    existingId = await Institution.findOne({
      institutionCode: data.institutionCode,
    });
  } catch {
    throw new ServiceUnavailableError();
  }
  if (existingId) {
    throw new ConflictError();
  }
  try {
    savedData = new Institution({
      institutionCode: data.institutionCode,
      name: data.name,
      email: data.email,
      phone: data.phone,
      status: "active",
    });
    await savedData.save({ session });
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  return savedData;
};
