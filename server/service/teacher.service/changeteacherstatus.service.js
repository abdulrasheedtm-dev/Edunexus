const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Teacher = require("../../models/teacher");
const User = require("../../models/user.model");
exports.changeTeacherStatus = async (
  authenticatedInstitutionId,
  authenticatedUserId,
  data,
) => {
  if (!authenticatedInstitutionId || !authenticatedUserId || !data) {
    throw new InvalidRequestError();
  }
  if (data.status !== "active" && data.status !== "inactive") {
    throw new BadRequestError();
  }
  let retrievedUser;
  try {
    retrievedUser = await User.findOne({
      institutionId: authenticatedInstitutionId,
      _id: authenticatedUserId,
    });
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
  let retrievedTeacher;
  try {
    retrievedTeacher = await Teacher.findOne({
      institutionId: authenticatedInstitutionId,
      userId: authenticatedUserId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedTeacher) {
    throw new ResourceUnavailableError();
  }
  let updatedStatus;
  try {
    updatedStatus = await Teacher.findOneAndUpdate(
      {
        institutionId: authenticatedInstitutionId,
        userId: authenticatedUserId,
      },
      {
        $set: {
          status: data.status,
        },
      },
      { new: true, runValidators: true },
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
  if (!updatedStatus) {
    throw new ResourceUnavailableError();
  }
  return updatedStatus;
};
