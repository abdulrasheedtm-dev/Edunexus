const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const User = require("../../models/user.model");
const Mark = require("../../models/mark");
const TeacherAssignment = require("../../models/teacherassignment");
const Assessment = require("../../models/assessment");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
exports.updateMark = async (
  authenticatedInstitutionId,
  markId,
  marksObtained,
  authenticatedUserId,
) => {
  if (
    !authenticatedInstitutionId ||
    !markId ||
    marksObtained === undefined ||
    marksObtained === null ||
    !authenticatedUserId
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
  let retrievedUser;
  try {
    retrievedUser = await User.findOne({
      _id: authenticatedUserId,
      institutionId: authenticatedInstitutionId,
      status: "active",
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
  let retrievedMark;
  try {
    retrievedMark = await Mark.findOne({
      institutionId: authenticatedInstitutionId,
      _id: markId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedMark) {
    throw new ResourceUnavailableError();
  }
  let retrievedAssessment;
  try {
    retrievedAssessment = await Assessment.findOne({
      _id: retrievedMark.assessmentId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAssessment) {
    throw new ResourceUnavailableError();
  }
  if (retrievedAssessment.status !== "completed") {
    throw new ResourceUnavailableError();
  }
  if (typeof marksObtained !== "number" && typeof marksObtained !== "string") {
    throw new BadRequestError();
  }
  if (String(marksObtained).trim() === "") {
    throw new BadRequestError();
  }
  let validatedMarks = Number(marksObtained);
  if (!Number.isFinite(validatedMarks)) {
    throw new BadRequestError();
  }
  if (validatedMarks < 0 || validatedMarks > retrievedAssessment.maximumMark) {
    throw new BadRequestError();
  }
  if (retrievedUser.role === "teacher") {
    let retrievedTeacherAssignment;
    try {
      retrievedTeacherAssignment = await TeacherAssignment.findOne({
        institutionId: authenticatedInstitutionId,
        teacherId: authenticatedUserId,
        classId: retrievedAssessment.classId,
        subjectId: retrievedAssessment.subjectId,
        academicYearId: retrievedAssessment.academicYearId,
        status: "active",
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (!retrievedTeacherAssignment) {
      throw new ResourceUnavailableError();
    }
  }
  let updatedMarkRecord;
  try {
    updatedMarkRecord = await Mark.findOneAndUpdate(
      { _id: markId, institutionId: authenticatedInstitutionId },
      {
        $set: {
          marksObtained: validatedMarks,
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
  if (!updatedMarkRecord) {
    throw new ResourceUnavailableError();
  }
  return updatedMarkRecord;
};
