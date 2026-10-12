const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const generateInstitutionalId = require("../student.service/generateinstitutionalid.service");
const ConflictError = require("../../errors/conflicterror");
const Institution = require("../../models/institution.model");
const Student = require("../../models/student");
exports.createStudent = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId) {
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
  let createdStudent;
  try {
    createdStudent = new Student({
      institutionalId: generateInstitutionalId.generateInstitutionalId(),
      institutionId: authenticatedInstitutionId,
      name: data.name,
      dateOfBirth: data.dateOfBirth,
      contactInformation: data.contactInformation,
      status: "active",
    });
    await createdStudent.save();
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
  return createdStudent;
};
