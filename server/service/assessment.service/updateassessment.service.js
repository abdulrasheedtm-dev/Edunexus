const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Assessment = require("../../models/assessment");
const AcademicYear = require("../../models/academicyear");
exports.updateAssessment = async (
  authenticatedInstitutionId,
  assessmentId,
  assessmentData,
) => {
  if (
    !authenticatedInstitutionId ||
    !assessmentId ||
    !assessmentData ||
    !assessmentData.title ||
    !assessmentData.assessmentType ||
    !assessmentData.assessmentDate ||
    assessmentData.maximumMark === undefined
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
  let retrievedAssessment;
  try {
    retrievedAssessment = await Assessment.findOne({
      institutionId: authenticatedInstitutionId,
      _id: assessmentId,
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
  if (retrievedAssessment.status === "scheduled") {
    if (assessmentData.title.trim() === "") {
      throw new BadRequestError();
    }
    let allowedAssessmentTypes = [
      "unit_test",
      "mid_term",
      "final_exam",
      "assignment",
      "other",
    ];
    if (!allowedAssessmentTypes.includes(assessmentData.assessmentType)) {
      throw new BadRequestError();
    }
    let assessmentDate = new Date(assessmentData.assessmentDate);
    if (isNaN(assessmentDate.getTime())) {
      throw new BadRequestError();
    }
    assessmentDate.setHours(0, 0, 0, 0);
    let retrievedAcademicYear;
    try {
      retrievedAcademicYear = await AcademicYear.findOne({
        institutionId: authenticatedInstitutionId,
        _id: retrievedAssessment.academicYearId,
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (!retrievedAcademicYear) {
      throw new ResourceUnavailableError();
    }
    if (retrievedAcademicYear.status !== "active") {
      throw new ResourceUnavailableError();
    }
    if (
      assessmentDate < retrievedAcademicYear.startDate ||
      assessmentDate > retrievedAcademicYear.endDate
    ) {
      throw new ResourceUnavailableError();
    }
    let incomingMaximumMark = Number(assessmentData.maximumMark);
    if (!Number.isInteger(incomingMaximumMark)) {
      throw new BadRequestError();
    }
    if (incomingMaximumMark <= 0) {
      throw new BadRequestError();
    }
    let existingRecordCheck;
    try {
      existingRecordCheck = await Assessment.findOne({
        _id: { $ne: assessmentId },
        institutionId: authenticatedInstitutionId,
        classId: retrievedAssessment.classId,
        subjectId: retrievedAssessment.subjectId,
        academicYearId: retrievedAssessment.academicYearId,
        title: assessmentData.title,
        assessmentDate: assessmentDate,
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (existingRecordCheck) {
      throw new ConflictError();
    }
    let allowedFields = [
      "title",
      "assessmentType",
      "assessmentDate",
      "maximumMark",
    ];
    let fieldsToUpdate = {};
    allowedFields.forEach((fields) => {
      if (assessmentData[fields] !== undefined) {
        fieldsToUpdate[fields] = assessmentData[fields];
      }
    });
    fieldsToUpdate.assessmentDate = assessmentDate;
    let updatedAssessment;
    try {
      updatedAssessment = await Assessment.findOneAndUpdate(
        { institutionId: authenticatedInstitutionId, _id: assessmentId },
        {
          $set: fieldsToUpdate,
        },
        { new: true, runValidators: true },
      );
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictError();
      }
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      if (error.name === "ValidationError") {
        throw new BadRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (!updatedAssessment) {
      throw new ResourceUnavailableError();
    }
    return updatedAssessment;
  }
  throw new BadRequestError();
};
