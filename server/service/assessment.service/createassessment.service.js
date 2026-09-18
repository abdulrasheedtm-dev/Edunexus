const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Class = require("../../models/class");
const Subject = require("../../models/subject");
const AcademicYear = require("../../models/academicyear");
const Assessment = require("../../models/assessment");
const DepartmentSubject = require("../../models/departmentsubject");
exports.createAssessment = async (
  authenticatedInstitutionId,
  assessmentData,
) => {
  if (
    !authenticatedInstitutionId ||
    !assessmentData ||
    !assessmentData.classId ||
    !assessmentData.subjectId ||
    !assessmentData.academicYearId ||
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
  let retrievedClass;
  try {
    retrievedClass = await Class.findOne({
      institutionId: authenticatedInstitutionId,
      status: "active",
      _id: assessmentData.classId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedClass) {
    throw new ResourceUnavailableError();
  }
  let retrievedAcademicYear;
  try {
    retrievedAcademicYear = await AcademicYear.findOne({
      institutionId: authenticatedInstitutionId,
      _id: assessmentData.academicYearId,
      status: "active",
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
  if (
    retrievedClass.academicYearId.toString() !== assessmentData.academicYearId
  ) {
    throw new ResourceUnavailableError();
  }
  let retrievedSubject;
  try {
    retrievedSubject = await Subject.findOne({
      institutionId: authenticatedInstitutionId,
      _id: assessmentData.subjectId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedSubject) {
    throw new ResourceUnavailableError();
  }
  let retrievedDepartmentSubject;
  try {
    retrievedDepartmentSubject = await DepartmentSubject.findOne({
      institutionId: authenticatedInstitutionId,
      departmentId: retrievedClass.departmentId,
      subjectId: assessmentData.subjectId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartmentSubject) {
    throw new ResourceUnavailableError();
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
  if (assessmentData.title.trim() === "") {
    throw new BadRequestError();
  }
  const checkValidDate = new Date(assessmentData.assessmentDate);
  if (isNaN(checkValidDate.getTime())) {
    throw new BadRequestError();
  }
  checkValidDate.setHours(0, 0, 0, 0);
  if (
    checkValidDate < retrievedAcademicYear.startDate ||
    checkValidDate > retrievedAcademicYear.endDate
  ) {
    throw new ResourceUnavailableError();
  }
  const incomingMaximumMark = Number(assessmentData.maximumMark);
  if (!Number.isInteger(incomingMaximumMark)) {
    throw new BadRequestError();
  }
  if (incomingMaximumMark <= 0) {
    throw new BadRequestError();
  }
  let existingRecordCheck;
  try {
    existingRecordCheck = await Assessment.findOne({
      institutionId: authenticatedInstitutionId,
      classId: assessmentData.classId,
      subjectId: assessmentData.subjectId,
      academicYearId: assessmentData.academicYearId,
      title: assessmentData.title,
      assessmentDate: checkValidDate,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new ConflictError();
    }
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (existingRecordCheck) {
    throw new ConflictError();
  }
  let createdRecord;
  try {
    createdRecord = new Assessment({
      institutionId: authenticatedInstitutionId,
      classId: assessmentData.classId,
      subjectId: assessmentData.subjectId,
      academicYearId: assessmentData.academicYearId,
      title: assessmentData.title,
      assessmentType: assessmentData.assessmentType,
      assessmentDate: checkValidDate,
      maximumMark: incomingMaximumMark,
      status: "scheduled",
    });
    await createdRecord.save();
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    throw new ServiceUnavailableError();
  }
  return createdRecord;
};
