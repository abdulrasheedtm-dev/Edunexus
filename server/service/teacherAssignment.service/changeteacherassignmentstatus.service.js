const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const TeacherAssignment = require("../../models/teacherassignment");
exports.changeTeacherAssignmentStatus = async (
  data,
  authenticatedInstitutionId,
) => {
  if (!data || !authenticatedInstitutionId || !data.teacherAssignmentId) {
    throw new InvalidRequestError();
  }
  if (data.status !== "active" && data.status !== "inactive") {
    throw new BadRequestError();
  }
  let retrievedTeacherAssignment;
  try {
    retrievedTeacherAssignment = await TeacherAssignment.findById(
      data.teacherAssignmentId,
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedTeacherAssignment) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedTeacherAssignment.institutionId.toString() !==
    authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  let updatedTeacherAssignment;
  try {
    updatedTeacherAssignment = await TeacherAssignment.findOneAndUpdate(
      {
        _id: data.teacherAssignmentId,
        institutionId: authenticatedInstitutionId,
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
  if (!updatedTeacherAssignment) {
    throw new ResourceUnavailableError();
  }
  return updatedTeacherAssignment;
};
