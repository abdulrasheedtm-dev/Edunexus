const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Teacher = require("../../models/teacher");
const User = require("../../models/user.model");
exports.createTeacher = async (
  authenticatedInstitutionId,
  targetUserId,
  data,
) => {
  if (!authenticatedInstitutionId || !targetUserId || !data) {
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
  let retrievedUser;
  try {
    retrievedUser = await User.findById(targetUserId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedUser) {
    throw new ResourceUnavailableError();
  }
  if (retrievedUser.institutionId.toString() !== authenticatedInstitutionId) {
    throw new ResourceUnavailableError();
  }
  if (retrievedUser.role !== "teacher") {
    throw new ResourceUnavailableError();
  }
  if (retrievedUser.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let checkTeacherRecord;
  try {
    checkTeacherRecord = await Teacher.findOne({
      institutionId: authenticatedInstitutionId,
      userId: targetUserId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (checkTeacherRecord) {
    throw new InvalidRequestError();
  }
  let createdTeacherRecord;
  try {
    createdTeacherRecord = new Teacher({
      institutionId: authenticatedInstitutionId,
      userId: targetUserId,
      name: data.name,
      dateOfBirth: data.dateOfBirth,
      contactInformation: data.contactInformation,
      qualification: data.qualification,
      specialization: data.specialization,
      joiningDate: data.joiningDate,
      status: "active",
    });
    await createdTeacherRecord.save();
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
  return createdTeacherRecord;
};
