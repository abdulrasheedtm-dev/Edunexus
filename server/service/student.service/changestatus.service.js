const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
const Student = require("../../models/student");
exports.changeStudentStatus = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId || !data.studentId) {
    throw new InvalidRequestError();
  }
  let retrievedStudent;
  try {
    retrievedStudent = await Student.findById(data.studentId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudent) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedStudent.institutionId.toString() !== authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  if (data.status !== "active" && data.status !== "inactive") {
    throw new BadRequestError();
  }
  let updateStatus;
  try {
    updateStatus = await Student.findOneAndUpdate(
      { _id: data.studentId, institutionId: authenticatedInstitutionId },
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
  if (!updateStatus) {
    throw new ResourceUnavailableError();
  }
  return updateStatus;
};
