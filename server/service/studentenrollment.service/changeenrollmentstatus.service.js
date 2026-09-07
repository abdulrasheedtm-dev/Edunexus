const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
const StudentEnrollment = require("../../models/studentenrollment");
exports.updateStudentEnrollment = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId || !data.enrollmentId) {
    throw new InvalidRequestError();
  }
  if (
    data.status !== "active" &&
    data.status !== "completed" &&
    data.status !== "transferred" &&
    data.status !== "withdrawn"
  ) {
    throw new BadRequestError();
  }
  let retrievedEnrollment;
  try {
    retrievedEnrollment = await StudentEnrollment.findById(data.enrollmentId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedEnrollment) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedEnrollment.institutionId.toString() !== authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  if (data.status === "active") {
    let isExist;
    try {
      isExist = await StudentEnrollment.exists({
        _id: { $ne: data.enrollmentId },
        institutionId: authenticatedInstitutionId,
        studentId: retrievedEnrollment.studentId,
        academicYearId: retrievedEnrollment.academicYearId,
        status: "active",
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (isExist) {
      throw new ConflictError();
    }
  }
  let updatedEnrollment;
  try {
    updatedEnrollment = await StudentEnrollment.findOneAndUpdate(
      { _id: data.enrollmentId, institutionId: authenticatedInstitutionId },
      {
        $set: {
          status: data.status,
        },
      },
      { new: true, runValidators: true },
    );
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
  if (!updatedEnrollment) {
    throw new ResourceUnavailableError();
  }
  return updatedEnrollment;
};
